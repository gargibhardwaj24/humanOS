const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src');

function findFetchFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(findFetchFiles(file));
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
      if (!file.includes('api.js') && !file.includes('Signup.jsx') && !file.includes('Login.jsx')) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('fetch(') || content.includes('fetch (')) {
          results.push(file);
        }
      }
    }
  });
  return results;
}

const files = findFetchFiles(directoryPath);

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  // Calculate relative path to api.js
  const dir = path.dirname(file);
  const srcPath = path.join(__dirname, 'src');
  const relPath = path.relative(dir, path.join(srcPath, 'utils', 'api'));
  let importPath = relPath.replace(/\\/g, '/');
  if (!importPath.startsWith('.')) importPath = './' + importPath;
  
  // Add import if not exists
  if (!content.includes('from "' + importPath + '"') && !content.includes("from '" + importPath + "'")) {
    // Add right after the first import or at top
    content = `import { apiFetch } from "${importPath}";\n` + content;
  }
  
  // Replace fetch( with apiFetch(
  content = content.replace(/\bfetch\s*\(/g, 'apiFetch(');
  
  // There are some places doing: const token = localStorage.getItem("token")
  // and manually adding headers. `apiFetch` handles that safely even if they already pass headers.
  
  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated', file);
});
