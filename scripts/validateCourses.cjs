const fs = require('fs');
const path = require('path');

function validate() {
  const jsonPath = path.join(__dirname, '../src/data/CLAVIS_Courses_Final_100.json');
  const imagesDir = path.join(__dirname, '../public/course-images');

  console.log('Starting hard sequence validation...');

  if (!fs.existsSync(jsonPath)) {
    console.error('FAIL: JSON file missing');
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const files = fs.readdirSync(imagesDir);

  const EXPECTED_COUNT = 310;

  if (data.length !== EXPECTED_COUNT) {
    console.error(`FAIL: Expected ${EXPECTED_COUNT} courses, got ${data.length}`);
    process.exit(1);
  }
  console.log(`PASS: COURSE COUNT: ${EXPECTED_COUNT}`);

  if (files.length !== EXPECTED_COUNT) {
    console.error(`FAIL: Expected ${EXPECTED_COUNT} images, got ${files.length}`);
    process.exit(1);
  }
  console.log(`PASS: IMAGE COUNT: ${EXPECTED_COUNT}`);

  const ids = new Set();
  const thumbs = new Set();

  for (let i = 0; i < EXPECTED_COUNT; i++) {
    const course = data[i];
    
    // Check ID
    if (course.id !== i + 1) {
      console.error(`FAIL: ID SEQUENCE mismatch at index ${i}. Expected ${i + 1}, got ${course.id}`);
      process.exit(1);
    }
    
    if (ids.has(course.id)) {
      console.error(`FAIL: Duplicate ID ${course.id}`);
      process.exit(1);
    }
    ids.add(course.id);

    // Check Thumbnail Mapping
    if (!course.thumbnail) {
      console.error(`FAIL: Missing thumbnail for ID ${course.id}`);
      process.exit(1);
    }

    const thumbFile = course.thumbnail.split('/').pop();
    if (!files.includes(thumbFile)) {
      console.error(`FAIL: Missing image file ${thumbFile} for ID ${course.id}`);
      process.exit(1);
    }

    if (thumbs.has(course.thumbnail)) {
      console.error(`FAIL: Duplicate thumbnail mapping ${course.thumbnail}`);
      process.exit(1);
    }
    thumbs.add(course.thumbnail);

    // Schema Check
    if (!course.category) {
      console.error(`FAIL: Missing category for ID ${course.id}`);
      process.exit(1);
    }
  }

  console.log('PASS: ID SEQUENCE');
  console.log('PASS: IMAGE MAPPING');
  console.log('PASS: CATEGORY DATA');

  console.log('VALIDATION COMPLETE. ALL PASSED.');
}

validate();
