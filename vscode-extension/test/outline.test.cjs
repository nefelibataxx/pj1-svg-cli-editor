const test = require('node:test');
const assert = require('node:assert/strict');
const { SvgOutlineParser } = require('../dist/SvgOutlineParser.js');
const parser = new SvgOutlineParser();
test('nested groups, anonymous nodes and exact selection/full ranges', () => {
  const xml = '<?xml version="1.0"?><svg>\r\n <g id="a"><rect id="r"/><text>中文</text></g></svg>';
  const [root] = parser.parse(xml); assert.equal(root.name, 'svg'); assert.equal(xml.slice(root.start, root.end), xml.slice(xml.indexOf('<svg>')));
  const group = root.children[0]; assert.equal(group.name, 'g#a'); assert.deepEqual(group.children.map(n => n.name), ['rect#r', 'text']);
  const rect = group.children[0]; assert.equal(xml.slice(rect.selectionStart, rect.selectionEnd), 'rect'); assert.equal(xml.slice(rect.start, rect.end), '<rect id="r"/>');
});
test('fresh content is parsed after edits, with no stale symbols', () => {
  assert.equal(parser.parse('<svg><rect id="old"/></svg>')[0].children[0].name, 'rect#old');
  assert.equal(parser.parse('<svg><circle id="new"/></svg>')[0].children[0].name, 'circle#new');
});
test('incomplete XML, mismatches, multiple roots and unsafe entities clear outline', () => {
  for (const source of ['<svg><g', '<svg><g></svg>', '<svg/><svg/>', '', '<!DOCTYPE svg><svg/>', '<svg>&missing;</svg>']) assert.deepEqual(parser.parse(source), []);
  assert.equal(parser.parse('<svg/>')[0].name, 'svg');
});
test('comments, CDATA, quoted angle brackets and entity-encoded IDs', () => {
  const root = parser.parse('<svg><!-- <fake/> --><text id="a&amp;b"><![CDATA[<fake>]]></text><g id="a>b"/></svg>')[0];
  assert.deepEqual(root.children.map(n => n.name), ['text#a&b', 'g#a>b']);
});
