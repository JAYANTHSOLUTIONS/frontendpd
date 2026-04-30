#!/bin/bash

# Find all .tsx files and convert them to .jsx
find src -name "*.tsx" -type f | while read file; do
  newfile="${file%.tsx}.jsx"
  cp "$file" "$newfile"
  echo "Converted: $file -> $newfile"
done

# Find all .ts files (except .d.ts) and convert them to .js
find src -name "*.ts" ! -name "*.d.ts" -type f | while read file; do
  newfile="${file%.ts}.js"
  cp "$file" "$newfile"
  echo "Converted: $file -> $newfile"
done

# Remove original .tsx files
find src -name "*.tsx" -type f -delete
echo "Removed all .tsx files"

# Remove original .ts files (except .d.ts)
find src -name "*.ts" ! -name "*.d.ts" -type f -delete
echo "Removed all .ts files"

echo "Conversion complete!"
