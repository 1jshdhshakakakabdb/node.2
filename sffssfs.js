const express = require('express');
const fs = require('fs');
const path = require('path');
const Joi = require('joi');

const app = express();
app.use(express.json());


const fileSchema = Joi.object({
  filename: Joi.string().alphanum().min(3).max(30).required(),
  content: Joi.string().required()
});

const FILE_DIR = path.join(__dirname, 'files');


if (!fs.existsSync(FILE_DIR)) {
  fs.mkdirSync(FILE_DIR);
}


app.post('/save', (req, res, next) => {
  const { error, value } = fileSchema.validate(req.body);
  if (error) return next(error);

  const filePath = path.join(FILE_DIR, value.filename + '.txt');

  fs.writeFile(filePath, value.content, (err) => {
    if (err) return next(err);
    res.json({ message: 'Plik zapisany pomyślnie.' });
  });
});

app.get('/read/:filename', (req, res, next) => {
  const filename = req.params.filename;
  const filePath = path.join(FILE_DIR, filename + '.txt');

  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) return next(err);
    res.json({ content: data });
  });
});


app.delete('/delete/:filename', (req, res, next) => {
  const filename = req.params.filename;
  const filePath = path.join(FILE_DIR, filename + '.txt');

  fs.unlink(filePath, (err) => {
    if (err) return next(err);
    res.json({ message: 'Plik usunięty pomyślnie.' });
  });
});


app.use((err, req, res, next) => {
  console.error('Błąd:', err.message);
  res.status(500).json({ error: 'Wystąpił błąd serwera.', details: err.message });
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serwer działa na porcie ${PORT}`);
});
