import test from 'node:test';
import assert from 'node:assert/strict';
import {bindSQL} from '../app/lib/sql-parameters.ts';
test('quotes hostile strings and preserves SQL literals',()=>{
 assert.equal(bindSQL("SELECT '?' AS x WHERE title=? AND id=?",["');DELETE FROM content_records;--",7]),"SELECT '?' AS x WHERE title=''');DELETE FROM content_records;--' AND id=7");
});
test('handles apostrophes, null, and JSON containing question marks',()=>{
 assert.equal(bindSQL('INSERT INTO t VALUES(?,?,?)',["O'Brien",null,'{"label":"why?"}']),`INSERT INTO t VALUES('O''Brien',NULL,'{"label":"why?"}')`);
});
test('rejects missing and unused parameters and invalid types',()=>{
 assert.throws(()=>bindSQL('SELECT ? ',[]));assert.throws(()=>bindSQL('SELECT 1',[1]));assert.throws(()=>bindSQL('SELECT ?',[{}]));
});
test('maps SQLite conflict handling without changing string values',()=>{
 assert.equal(bindSQL('INSERT OR IGNORE INTO t VALUES(?)',['OR IGNORE']),"INSERT INTO t VALUES('OR IGNORE') ON CONFLICT DO NOTHING");
});
