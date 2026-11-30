import json
import os
import re
import sqlite3
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field
from typing import Literal


class Model(BaseModel):
    model_config = ConfigDict(strict=True)


class Reference(Model):
    tableId: str
    columnId: str


class Column(Model):
    id: str
    name: str = Field(pattern=r'^[A-Za-z_][A-Za-z0-9_]*$')
    type: Literal['INTEGER', 'REAL', 'TEXT']
    primaryKey: bool
    references: Reference | None = None


class Table(Model):
    id: str
    name: str = Field(pattern=r'^[A-Za-z_][A-Za-z0-9_]*$')
    columns: list[Column]


class Schema(Model):
    tables: list[Table]


class CreateProject(Model):
    name: str
    template: Literal['university'] | None = None


class SaveSchema(Model):
    revision: int
    schema_: Schema = Field(alias='schema')


def column(name, kind, pk=False, references=None):
    result = dict(id=name, name=name, type=kind, primaryKey=pk)
    if references:
        result['references'] = references
    return result


UNIVERSITY = {'tables': [
    dict(id='groups', name='groups', columns=[column('id', 'INTEGER', True), column('title', 'TEXT')]),
    dict(id='students', name='students', columns=[column('id', 'INTEGER', True), column('name', 'TEXT'),
         column('age', 'INTEGER'), column('group_id', 'INTEGER', references=dict(tableId='groups', columnId='id'))])
]}


class APIError(Exception):
    def __init__(self, status, code, message):
        self.status, self.code, self.message = status, code, message


def invalid(message):
    raise APIError(422, 'INVALID_SCHEMA', message)


def validate_schema(schema):
    tables = schema['tables']
    if len({t['id'] for t in tables}) != len(tables) or len({t['name'].lower() for t in tables}) != len(tables):
        invalid('Таблицы должны иметь уникальные ID и имена.')
    by_id = {t['id']: t for t in tables}
    for table in tables:
        cols = table['columns']
        if not table['id'] or not cols:
            invalid('У таблицы должны быть ID и поля.')
        if table['name'].lower().startswith('sqlite_') or table['name'].lower() == '__ezsql_project':
            invalid('Это имя таблицы зарезервировано.')
        if len({c['id'] for c in cols}) != len(cols) or len({c['name'].lower() for c in cols}) != len(cols) or any(not c['id'] for c in cols):
            invalid('Поля должны иметь уникальные ID и имена.')
        if sum(c['primaryKey'] for c in cols) != 1:
            invalid('У таблицы должен быть один первичный ключ.')
        for col in cols:
            ref = col.get('references')
            if ref:
                target = next((c for c in by_id.get(ref['tableId'], {}).get('columns', []) if c['id'] == ref['columnId']), None)
                if target is None or not target['primaryKey'] or target['type'] != col['type']:
                    invalid('Внешний ключ должен ссылаться на существующий PK того же типа.')


def quote(name):
    if not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_]*', name):
        invalid('Некорректное имя SQL.')
    return '"' + name + '"'


def create_tables(db, schema):
    tables = {t['id']: t for t in schema['tables']}
    for table in schema['tables']:
        definitions = []
        for col in table['columns']:
            definition = quote(col['name']) + ' ' + col['type'] + (' PRIMARY KEY' if col['primaryKey'] else '')
            ref = col.get('references')
            if ref:
                target = tables[ref['tableId']]
                target_col = next(c for c in target['columns'] if c['id'] == ref['columnId'])
                definition += ' REFERENCES ' + quote(target['name']) + '(' + quote(target_col['name']) + ')'
            definitions.append(definition)
        db.execute('CREATE TABLE ' + quote(table['name']) + ' (' + ', '.join(definitions) + ')')


def create_app(data_dir=None):
    root = Path(data_dir or os.environ.get('EZSQL_DATA_DIR', Path(__file__).parent / 'data'))
    root.mkdir(parents=True, exist_ok=True)
    app = FastAPI(title='EZ SQL projects')

    @app.exception_handler(APIError)
    async def api_error(request, exc):
        return JSONResponse(status_code=exc.status, content={'error': {'code': exc.code, 'message': exc.message}})

    @app.exception_handler(RequestValidationError)
    async def input_error(request: Request, exc):
        code = 'INVALID_SCHEMA' if request.url.path.endswith('/schema') else 'INVALID_INPUT'
        return JSONResponse(status_code=422, content={'error': {'code': code, 'message': 'Проверьте формат и обязательные поля запроса.'}})

    def connect(project_id):
        # Never interpret a client supplied ID as a filesystem path.
        if not re.fullmatch(r'[0-9a-f]{32}', project_id) or not (root / (project_id + '.sqlite3')).is_file():
            raise APIError(404, 'NOT_FOUND', 'Проект не найден.')
        db = sqlite3.connect(root / (project_id + '.sqlite3'))
        db.execute('PRAGMA foreign_keys = ON')
        return db

    def read(db):
        return json.loads(db.execute('SELECT payload FROM __ezsql_project').fetchone()[0])

    @app.get('/api/projects')
    def list_projects():
        result = []
        for path in sorted(root.glob('*.sqlite3')):
            db = connect(path.stem)
            try:
                project = read(db)
                result.append({'id': project['id'], 'name': project['name']})
            finally:
                db.close()
        return result

    @app.post('/api/projects', status_code=201)
    def create(body: CreateProject):
        project_id = uuid4().hex
        schema = UNIVERSITY if body.template else {'tables': []}
        project = dict(id=project_id, name=body.name, revision=1, schema=schema)
        db = sqlite3.connect(root / (project_id + '.sqlite3'))
        try:
            db.execute('PRAGMA foreign_keys = ON')
            with db:
                db.execute('CREATE TABLE __ezsql_project (payload TEXT NOT NULL)')
                create_tables(db, schema)
                if body.template:
                    db.executemany('INSERT INTO groups VALUES (?, ?)', [(1, 'ИТ-1'), (2, 'ИТ-2')])
                    db.executemany('INSERT INTO students VALUES (?, ?, ?, ?)', [(1, 'Анна', 20, 1), (2, 'Иван', 19, 1), (3, 'Мария', 21, 2)])
                db.execute('INSERT INTO __ezsql_project VALUES (?)', (json.dumps(project, ensure_ascii=False),))
        finally:
            db.close()
        return project

    @app.get('/api/projects/{project_id}')
    def get(project_id: str):
        db = connect(project_id)
        try:
            return read(db)
        finally:
            db.close()

    @app.put('/api/projects/{project_id}/schema')
    def save(project_id: str, body: SaveSchema):
        db = connect(project_id)
        try:
            # Disable enforcement only during transactional rebuild; check all FKs before commit.
            db.execute('PRAGMA foreign_keys = OFF')
            db.execute('BEGIN IMMEDIATE')
            project = read(db)
            if body.revision != project['revision']:
                raise APIError(409, 'REVISION_CONFLICT', 'Схема уже изменена. Откройте актуальную версию.')
            schema = body.schema_.model_dump(exclude_none=True)
            validate_schema(schema)
            # Rebuild inside one transaction; preserve values by stable table/column IDs.
            old_tables = {t['id']: t for t in project['schema']['tables']}
            new_tables = {t['id']: t for t in schema['tables']}
            rows = {}
            for tid, table in old_tables.items():
                rows[tid] = db.execute('SELECT * FROM ' + quote(table['name'])).fetchall()
                if rows[tid]:
                    new = new_tables.get(tid)
                    old_cols = {c['id']: c for c in table['columns']}
                    new_cols = {c['id']: c for c in new['columns']} if new else {}
                    if not new or any(cid not in new_cols or c['type'] != new_cols[cid]['type'] or c['primaryKey'] != new_cols[cid]['primaryKey'] for cid, c in old_cols.items()):
                        raise APIError(409, 'UNSAFE_SCHEMA_CHANGE', 'Изменение может привести к потере данных.')
            for table in old_tables.values():
                db.execute('DROP TABLE ' + quote(table['name']))
            create_tables(db, schema)
            for tid, new in new_tables.items():
                if not rows.get(tid):
                    continue
                old = old_tables[tid]
                positions = {c['id']: i for i, c in enumerate(old['columns'])}
                names = ', '.join(quote(c['name']) for c in new['columns'])
                placeholders = ', '.join('?' for _ in new['columns'])
                values = [tuple(row[positions[c['id']]] if c['id'] in positions else None for c in new['columns']) for row in rows[tid]]
                db.executemany('INSERT INTO ' + quote(new['name']) + ' (' + names + ') VALUES (' + placeholders + ')', values)
            if db.execute('PRAGMA foreign_key_check').fetchone():
                invalid('Связь не соответствует сохранённым данным.')
            project.update(schema=schema, revision=project['revision'] + 1)
            db.execute('UPDATE __ezsql_project SET payload = ?', (json.dumps(project, ensure_ascii=False),))
            db.commit()
            return project
        except sqlite3.IntegrityError:
            raise APIError(422, 'INVALID_SCHEMA', 'Схема нарушает ограничения сохранённых данных.')
        finally:
            db.close()

    return app


app = create_app()
