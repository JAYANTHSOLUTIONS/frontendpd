#!/bin/bash

# Update all .jsx and .js files to use .jsx/.js imports instead of .tsx/.ts

# Replace all imports of .tsx files with .jsx
find src -type f \( -name "*.jsx" -o -name "*.js" \) -exec sed -i "s/from ['\"]\.\/\([^'\"]*\)\.tsx['\"]/from '.\/\1.jsx'/g" {} +
find src -type f \( -name "*.jsx" -o -name "*.js" \) -exec sed -i "s/from ['\"]\.\.\/\([^'\"]*\)\.tsx['\"]/from '..\/\1.jsx'/g" {} +
find src -type f \( -name "*.jsx" -o -name "*.js" \) -exec sed -i "s/from ['\"]\.\.\/\.\.\/\([^'\"]*\)\.tsx['\"]/from '..\/..\/\1.jsx'/g" {} +
find src -type f \( -name "*.jsx" -o -name "*.js" \) -exec sed -i "s/from ['\"]\.\.\/\.\.\/\.\.\/\([^'\"]*\)\.tsx['\"]/from '..\/..\/..\/\1.jsx'/g" {} +

# Replace all imports of .ts files with .js (but keep @ alias imports and node_modules)
find src -type f \( -name "*.jsx" -o -name "*.js" \) -exec sed -i "s/from ['\"]\.\/\([^'\"]*\)\.ts['\"]/from '.\/\1.js'/g" {} +
find src -type f \( -name "*.jsx" -o -name "*.js" \) -exec sed -i "s/from ['\"]\.\.\/\([^'\"]*\)\.ts['\"]/from '..\/\1.js'/g" {} +
find src -type f \( -name "*.jsx" -o -name "*.js" \) -exec sed -i "s/from ['\"]\.\.\/\.\.\/\([^'\"]*\)\.ts['\"]/from '..\/..\/\1.js'/g" {} +
find src -type f \( -name "*.jsx" -o -name "*.js" \) -exec sed -i "s/from ['\"]\.\.\/\.\.\/\.\.\/\([^'\"]*\)\.ts['\"]/from '..\/..\/..\/\1.js'/g" {} +

# Handle import statements with @ alias - update service imports
find src -type f \( -name "*.jsx" -o -name "*.js" \) -exec sed -i "s/from ['\"]@\/services\/\([^'\"]*\)\.ts['\"]/from '@\/services\/\1.js'/g" {} +
find src -type f \( -name "*.jsx" -o -name "*.js" \) -exec sed -i "s/from ['\"]@\/context\/\([^'\"]*\)\.tsx['\"]/from '@\/context\/\1.jsx'/g" {} +
find src -type f \( -name "*.jsx" -o -name "*.js" \) -exec sed -i "s/from ['\"]@\/components\/\([^'\"]*\)\.tsx['\"]/from '@\/components\/\1.jsx'/g" {} +

echo "Import statements updated!"
