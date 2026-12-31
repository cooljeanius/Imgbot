const assert = require('node:assert/strict')
const test = require('node:test')

function render(path, source) {
  let task
  let output
  const files = {
    'layout.jst': '<title><%=title%></title>\n<%=content%>',
    [path]: source
  }
  const grunt = {
    registerMultiTask(name, callback) {
      task = callback
    },
    file: {
      read(name) {
        return files[name]
      },
      write(name, content) {
        output = content
      }
    },
    log: { writeln() {} }
  }

  require('../tasks/markdown')(grunt)
  task.call({
    options: () => ({ template: 'layout.jst' }),
    files: [{ src: [path], dest: 'dist/index.html' }]
  })
  return output
}

test('preserves HTML and its title metadata', () => {
  const source = '<!-- @@@title: Example@@@ -->\n\n<div>Site</div>\n'
  assert.equal(render('index.html', source), `<title> Example</title>\n${source}`)
})

test('renders Markdown with the existing heading anchor format', () => {
  const source = '<!-- @@@title: Policy@@@ -->\n\n## 1.0 Policy & **Safety**\n'
  const output = render('policy.md', source)
  assert.match(output, /<title> Policy<\/title>/)
  assert.match(output, /<h2 id="1-0-policy-safety">1\.0 Policy &amp; <strong>Safety<\/strong><\/h2>/)
})
