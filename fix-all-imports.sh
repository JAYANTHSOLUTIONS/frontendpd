#!/bin/bash

# Fix all imports in .js and .jsx files to include proper extensions
find src -type f \( -name "*.js" -o -name "*.jsx" \) | while read file; do
  tmpfile="$file.tmp"
  
  # Add .jsx extension to relative imports that don't have an extension
  sed -E "s/from ['\"](\.[^'\"]*)\/([-a-zA-Z0-9_]+)['\"]$/from '\1\/\2.jsx'/g" "$file" > "$tmpfile"
  
  # Handle imports with @ alias
  sed -i -E "s/from ['\"]@\/([-a-zA-Z0-9_/]+)['\"]$/from '@\/\1.jsx'/g" "$tmpfile"
  
  # Restore already-good paths (don't double up extensions)
  sed -i "s/\.jsx\.jsx/.jsx/g" "$tmpfile"
  sed -i "s/\.js\.js/.js/g" "$tmpfile"
  
  mv "$tmpfile" "$file"
done

echo "All imports fixed!"
