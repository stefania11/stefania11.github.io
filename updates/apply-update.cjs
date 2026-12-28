const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { createRequire } = require('module');
const dependencyRequire = createRequire(path.resolve(process.argv[3] || process.cwd(), 'package.json'));
const parser = dependencyRequire('@babel/parser');
const traverse = dependencyRequire('@babel/traverse').default;
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const content = JSON.parse(fs.readFileSync(path.join(root, 'updates/october-2026.json')));
const { paper, project } = JSON.parse(fs.readFileSync(path.join(root, 'updates/autosim.json')));
const papers2026 = [paper, ...content.papers];
const homepagePapers = papers2026.slice(0, 3);
for (const asset of [project.image, project.poster, project.video]) fs.accessSync(path.join(root, asset));
const htmlPath = path.join(root, 'index.html');
const html = require('child_process').execFileSync('git', ['show', '6ee42faebfdba7d38e4dcc712a82ebe6babc6135:index.html'], {cwd:root,encoding:'utf8'});
const bundleName = html.match(/src="\/assets\/(index-[^"]+\.js)"/)[1];
const bundlePath = path.join(root, 'assets', bundleName);
const source = fs.readFileSync(bundlePath, 'utf8');
const ast = parser.parse(source, {sourceType: 'module'});
const edits = [];
const found = new Set();
function add(name, start, end, text) {
  if (found.has(name)) throw new Error('Duplicate target: ' + name);
  found.add(name); edits.push({start,end,text});
}
function field(node, name) { return node.properties.find(p => (p.key.name || p.key.value) === name).value; }
traverse(ast, {
  FunctionDeclaration(p) {
    if (p.node.id.name === 'zE') {
      const array = p.node.body.body[0].declarations[0].init;
      if (field(array.elements[0], 'title').value !== 'Real-time Experiments with an AI Co-Scientist') throw Error('Unexpected talk');
      add('talk', array.elements[0].start, array.elements[0].end, JSON.stringify(content.featuredTalk));
    }
    if (p.node.id.name === 'GE') {
      p.traverse({VariableDeclarator(v) {
        if (v.node.id.name === 's') {
          const tags = Object.fromEntries(papers2026.map(p => [p.id,p.tags]));
          add('tags', v.node.init.start+1, v.node.init.start+1, JSON.stringify(tags).slice(1,-1)+',');
        }
        if (v.node.id.name === 'l') {
          const year = v.node.init.elements[0];
          if (field(year,'year').value !== '2026') throw Error('Unexpected year');
          const items = field(field(year,'categories').elements[0],'items');
          const papers = papers2026.map(({tags,...paper}) => paper);
          add('papers', items.start, items.end, JSON.stringify(papers));
        }
      }});
    }
    if (p.node.id.name === 'OE') {
      const projects = p.node.body.body[0].declarations[0].init;
      if (field(projects.elements[0], 'title').value !== 'Self-Improving Research Agents') throw Error('Unexpected projects');
      add('project', projects.start+1, projects.start+1, JSON.stringify({...project, paper: paper.link}) + ',');
      // The published project renderer maps each project to "r". Keep its image
      // and button markup intact for projects without a demo or extra links.
      p.traverse({ConditionalExpression(order) {
        // Apply the image-first mobile layout to every project, including odd rows.
        const classes = order.node.consequent.value;
        if (classes === 'order-2 md:order-1' || classes === 'order-1 md:order-2') {
          add('project-layout-' + classes, order.node.start, order.node.end, JSON.stringify(classes));
        }
      }, CallExpression(call) {
        const [tag, props] = call.node.arguments;
        if (tag?.value === 'div') {
          // Only the outer section should own the #projects anchor.
          const id = props.properties.find(prop => prop.key?.name === 'id');
          if (id?.value.value === 'projects') add('duplicate-project-id', id.start, id.end+1, '');
        }
        if (tag?.value === 'img' && field(props, 'src').object.name === 'r') {
          const frame = call.findParent(parent => parent.isCallExpression()).node;
          add('project-demo', frame.start, frame.start, `r.video ? d.jsx("video", {
            src:r.video, poster:r.poster, autoPlay:true, muted:true, loop:true,
            playsInline:true, controls:true, "aria-label":r.videoLabel,
            className:"relative block w-full aspect-video rounded-lg bg-white"
          }) : `);
        }
        if (tag?.property?.name === 'a' && field(props, 'children').value === 'Visit Project') {
          const button = source.slice(call.node.start, call.node.end);
          add('project-links', call.node.start, call.node.end, `d.jsxs("div", {
            className:"flex flex-wrap items-center gap-4", children:[
              ${button},
              r.paper && d.jsx("a",{href:r.paper, target:"_blank", rel:"noopener noreferrer", className:"text-sm font-medium text-blue-600 hover:text-blue-800", children:"Read Preprint"}),
              r.code && d.jsx("a",{href:r.code, target:"_blank", rel:"noopener noreferrer", className:"text-sm font-medium text-blue-600 hover:text-blue-800", children:"GitHub"})
            ]})`);
        }
      }});
    }
    if (p.node.id.name === 'ME') {
      add('remove-news', p.node.start, p.node.end, '');
    }
    if (p.node.id.name === 'hi') {
      p.traverse({
        VariableDeclarator(v) {
          if (v.node.id.name === 'o') {
            add('navigation',v.node.init.start,v.node.init.end,JSON.stringify([
              {id:'talks',label:'Talks'},
              {id:'projects',label:'Projects'}
            ]));
          }
        },
        CallExpression(call) {
          if (call.node.arguments[0]?.value === 'nav') {
            const props=call.node.arguments[1];
            const children=field(props,'children');
            const desktop=field(props,'className').value.includes('md:flex');
            const style=desktop ? 'text-sm relative nav-link hover:text-gray-600 transition-colors' : 'py-2 px-4 hover:bg-gray-50 rounded-md transition-colors';
            const blog=',d.jsx("a",{href:"https://stefaniadruga.substack.com/",target:"_blank",rel:"noopener noreferrer",className:'+JSON.stringify(style)+',children:"Blog"})';
            add(desktop ? 'blog-desktop' : 'blog-mobile',children.end-1,children.end-1,blog);
          }
        }
      });
    }
    if (p.node.id.name === 'WE') {
      p.traverse({CallExpression(call) {
        if (call.node.callee.property?.name === 'scrollTo') {
          // The portfolio mounts after navigation, so the browser may have
          // looked for the requested section before it was in the document.
          add('section-link',call.node.start,call.node.end,
            'location.hash ? document.getElementById(location.hash.slice(1))?.scrollIntoView() : window.scrollTo(0,0)');
        }
        if (call.node.arguments[0]?.value === 'section') {
          const id=field(call.node.arguments[1],'id');
          if(id.value==='news') add('home-papers',call.node.start,call.node.end,'d.jsx(SD2026Updates,{})');
          if(id.value==='projects') add('project-anchor',id.end,id.end,',style:{scrollMarginTop:48}');
        }
      }});
      const component = `
function SD2026Updates() {
  const papers = ${JSON.stringify(homepagePapers)};
  const logo = ${JSON.stringify(project.image)};
  const link = (href, label) => d.jsx("a", {href, target:"_blank", rel:"noopener noreferrer", className:"inline-flex items-center text-blue-600 hover:text-blue-800 font-medium", children:label});
  const heading = title => d.jsxs("h2", {className:"text-4xl md:text-5xl font-bold mb-12 relative", children:[title,d.jsx("span", {className:"absolute -bottom-2 left-0 w-24 h-1 bg-[#C1F0DB]"})]});
  return d.jsxs(d.Fragment, {children:[
    d.jsx("section", {id:"recent-publications",style:{scrollMarginTop:48},className:"py-20 px-6 md:px-16 bg-gray-50",children:d.jsxs("div", {className:"container mx-auto",children:[
      heading("New Papers"),
      d.jsx("div", {className:"grid grid-cols-1 md:grid-cols-2 gap-6",children:papers.map(paper => {
        const featured = paper.id === ${JSON.stringify(paper.id)};
        return d.jsxs("article", {className:"bg-white p-6 rounded-xl shadow-sm flex flex-col md:flex-row gap-4",
          style:featured ? {gridColumn:"1 / -1"} : undefined, children:[
            d.jsxs("div", {className:"flex flex-col flex-1",children:[
              d.jsx("p", {className:"text-sm font-medium text-gray-600 mb-3",children:paper.venue}),
              d.jsx("h3", {className:"text-xl font-bold mb-3",children:paper.title}),
              d.jsx("p", {className:"text-gray-700 mb-4",children:paper.authors}),
              d.jsxs("div", {className:"mt-auto flex flex-wrap gap-4",children:[
                link(paper.link,paper.link.startsWith("/pdf/") ? "Read Paper (PDF)" : "Read Paper on arXiv"),
                featured && d.jsx("a",{href:"#projects",className:"text-blue-600 hover:text-blue-800 font-medium",children:"View AutoSim"})
              ]})
            ]}),
            featured && d.jsx("div", {className:"hidden md:flex md:items-center md:w-1/3 justify-center",children:
              d.jsx("img",{src:logo,alt:"AutoSim",className:"w-full",style:{maxWidth:260}})})
          ]},paper.id);
      })}),
      d.jsx("div", {className:"mt-4",children:link("/publications","View All Publications")})
    ]})})
  ]});
}
`;
      add('component',p.node.start,p.node.start,component);
    }
  }
});
if (found.size !== 17) throw Error('Missing targets '+ [...found]);
let output=source;
for (const e of edits.sort((a,b)=>b.start-a.start)) output=output.slice(0,e.start)+e.text+output.slice(e.end);
parser.parse(output,{sourceType:'module'});
const newName='index-'+crypto.createHash('sha256').update(output).digest('hex').slice(0,10)+'.js';
fs.writeFileSync(path.join(root,'assets',newName),output);
fs.writeFileSync(htmlPath,html.replace(bundleName,newName));
// GitHub Pages serves the same SPA shell at deep links.
const fallbackPath=path.join(root,'404.html');
const fallback=fs.readFileSync(fallbackPath,'utf8');
if (fallback.includes(bundleName)) fs.writeFileSync(fallbackPath,fallback.replaceAll(bundleName,newName));
console.log(JSON.stringify({oldBundle:bundleName,newBundle:newName,targets:[...found]}));
