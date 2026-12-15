import test from 'node:test';
import assert from 'node:assert/strict';
import {createIndex, matchQuestion, normalizeStem} from '../src/background/matcher.js';

test('选择题末尾空括号和问号字形可匹配，填空题保留空位', () => {
  assert.equal(normalizeStem('这是问题?( )', 'single_choice'), normalizeStem('这是问题？', 'single_choice'));
  assert.notEqual(normalizeStem('这是填空( )', 'fill_blank'), normalizeStem('这是填空', 'fill_blank'));
});

const page = (overrides = {}) => ({index:1,type:'single',stem:'1、【单选题】选择正确的名称（2分）',options:[{key:'A',label:'乙'},{key:'B',label:'甲'}],blanks:0,images:[],...overrides});
const bank = (overrides = {}) => ({id:'q1',type:'single_choice',stem:'选择正确的名称',options:['甲','乙'],answer:'A',...overrides});
const match = (p, ...rows) => matchQuestion(p, createIndex(rows));

test('选项重排后根据内容重新定位答案', () => {
  assert.deepEqual(match(page(),bank()).answer,['B']);
});
test('多选题的各个选项均按文字对应', () => {
  const p=page({type:'multiple',options:[{key:'A',label:'丙'},{key:'B',label:'甲'},{key:'C',label:'乙'}]});
  const q=bank({type:'multi_choice',options:['甲','乙','丙'],answer:'AC'});
  assert.deepEqual(match(p,q).answer,['A','B']);
});
test('选项不一致、重复、无答案或未公布时跳过', () => {
  assert.equal(match(page(),bank({options:['甲','丙']})).fillable,false);
  assert.equal(match(page({options:[{key:'A',label:'甲'},{key:'B',label:'甲'}]}),bank()).fillable,false);
  assert.equal(match(page(),bank({answer:''})).fillable,false);
  assert.equal(match(page(),bank({answer:'A',answerStatus:'unpublished'})).fillable,false);
});
test('相同题目出现冲突答案时跳过，不依赖题库顺序', () => {
  const a=bank(), b=bank({id:'q2',answer:'B'});
  assert.match(match(page(),a,b).reason,/冲突/);
  assert.match(match(page(),b,a).reason,/冲突/);
});
test('题干相同而选项不同的题目不会错误竞争', () => {
  const other=bank({id:'q2',options:['丙','丁'],answer:'B'});
  assert.deepEqual(match(page(),other,bank()).answer,['B']);
});
test('题干或选项带图片时跳过自动填写', () => {
  assert.match(match(page({images:['https://example.test/diagram.png']}),bank()).reason,/图片/);
  assert.match(match(page(),bank({media:[{target:'option',id:'a'.repeat(64),optionIndex:0}]})).reason,/图片/);
});
test('判断题可对应对错和正确错误但不能颠倒', () => {
  const p=page({type:'judge',options:[{key:'A',label:'错误'},{key:'B',label:'正确'}]});
  const q=bank({type:'true_false',options:['对','错'],answer:'A'});
  assert.deepEqual(match(p,q).answer,['B']);
});
test('多空答案无法可靠拆分时跳过；单个简答保留分号', () => {
  const q=bank({type:'fill_blank',options:[],answer:'甲；乙'});
  assert.match(match(page({type:'fill',options:[],blanks:2}),q).reason,/多空/);
  assert.deepEqual(match(page({type:'short',options:[]}),bank({type:'short_answer',options:[],answer:'甲；乙'})).answer,['甲；乙']);
});
test('英文大小写和代码内部空格有意义，不应被抹掉', () => {
  assert.notEqual(normalizeStem('代码 a B'),normalizeStem('代码 ab'));
  assert.notEqual(normalizeStem('Foo()'),normalizeStem('foo()'));
  assert.equal(match(page({stem:'Foo()'}),bank({stem:'foo()'})).fillable,false);
});
test('未知题型或无法识别答案时不会填写', () => {
  assert.equal(match(page({type:'unknown'}),bank()).fillable,false);
  assert.equal(match(page(),bank({answer:'Z'})).fillable,false);
  assert.equal(match(page(),bank({answer:'AB'})).fillable,false);
});
test('选项本身的字母与标点不能当作编号忽略', () => {
  const p=page({options:[{key:'A',label:'alpha'},{key:'B',label:'乙'}]});
  assert.equal(match(p,bank({options:['A. alpha','乙']})).fillable,false);
});
test('页面没有完整选项控件时不提示可填写', () => {
  assert.match(match(page({inputCount:1}),bank()).reason,/控件/);
  assert.match(match(page({inputCount:2,disabledChoices:true}),bank()).reason,/控件/);
});
test('包含未公布字样的状态也不自动填写', () => {
  assert.match(match(page(),bank({answerStatus:'平台尚未公布答案'})).reason,/未公布/);
});
test('已完成页面能查看匹配答案但不能填写', () => {
  const result = match(page({inputCount:0}), bank());
  assert.equal(result.fillable, false);
  assert.deepEqual(result.answer,['B']);
  assert.match(result.reason,/仅供查看/);
});
test('已完成页面仍拒绝选项不符和答案冲突', () => {
  const p=page({inputCount:0});
  assert.equal(match(p,bank({options:['甲','丙']})).answer,undefined);
  assert.match(match(p,bank(),bank({id:'q2',answer:'B'})).reason,/冲突/);
});
