const marked = require('marked')
const _ = require('lodash')

const renderer = new marked.Renderer()
renderer.heading = function({ tokens, depth }) {
  const text = this.parser.parseInline(tokens, this.parser.textRenderer)
  const id = _.unescape(text).toLowerCase().replace(/[^\w]+/g, '-')
  return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`
}

module.exports = grunt => {
  grunt.registerMultiTask('markdown', function() {
    const options = this.options()
    const template = _.template(grunt.file.read(options.template))

    for (const file of this.files) {
      for (const path of file.src) {
        const source = grunt.file.read(path)
        const context = {}
        const metadata = /@@@([^:]+):(.*?)@@@/g
        let match

        while ((match = metadata.exec(source)) !== null) {
          context[match[1]] = match[2]
        }

        context.content = path.endsWith('.html')
          ? source
          : marked.parse(source, { async: false, renderer })
        grunt.file.write(file.dest, template(context))
        grunt.log.writeln(`File "${file.dest}" created.`)
      }
    }
  })
}
