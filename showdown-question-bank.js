const { createHash } = require('node:crypto');
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const { parse } = require('csv-parse/sync');

const seen = new Set();
const images = new Set(['memoire-plateau.png','memoire-cables.png']);
const rows = parse(readFileSync(join(__dirname,'showdown-questions.csv')),{
  bom:true, columns:true, delimiter:';', skip_empty_lines:true, trim:true,
});

module.exports = rows.map((row,index) => {
  const category = row['Catégorie'];
  const question = row['Question'];
  const difficulty = Number(row['Difficulté']);
  const options = ['Bonne réponse','Mauvaise réponse 1','Mauvaise réponse 2','Mauvaise réponse 3'].map(field => row[field]);
  const key = question?.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const image = row['Image à mémoriser'] || undefined;
  if (!category || !key || seen.has(key) || ![1,2,3].includes(difficulty)
    || options.some(option => !option) || new Set(options.map(option => option.toLowerCase())).size !== 4
    || (image && (!images.has(image) || !existsSync(join(__dirname,'showdown',image))))) {
    throw Error(`Question invalide à la ligne ${index + 2} de showdown-questions.csv.`);
  }
  seen.add(key);
  return {id:createHash('sha256').update(key).digest('hex').slice(0,20),category,question,difficulty,options,image,
    memory:row['Séquence à mémoriser'] || undefined,visual:row['Indice visuel'] || undefined,
    explanation:row['Correction'] || undefined,notes:row['Observation (s)'] || undefined};
});
