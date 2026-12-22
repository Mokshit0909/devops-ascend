import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
test('90 ordered lessons with exercises and resource links',()=>{
 const {topics,lessons}=JSON.parse(readFileSync('app/course.json'))
 assert.equal(lessons.length,90)
 lessons.forEach((lesson,i)=>{
  assert.equal(lesson.day,i+1)
  assert.ok(topics[lesson.week])
  for(const key of ['title','section','lab','python','project','question','answer','prep']) assert.ok(lesson[key]?.trim())
  for(const key of ['link','py']) assert.equal(new URL(lesson[key][1]).protocol,'https:')
 })
})
