#!/bin/bash

# This script removes TypeScript-specific syntax from JavaScript files
# It handles the most common patterns while preserving functionality

# Find all .js and .jsx files
find src -type f \( -name "*.js" -o -name "*.jsx" \) | while read file; do
  # Create a temporary file
  tmpfile="$file.tmp"
  
  # Remove all interface and type declarations (entire lines)
  sed '/^[[:space:]]*\(export[[:space:]]*\)\?\(interface\|type\)[[:space:]]/d' "$file" > "$tmpfile"
  
  # Remove <Type> generics from function parameters and returns
  sed -i 's/<[^>]*>//g' "$tmpfile"
  
  # Remove : Type annotations from function parameters (but preserve commas and parens)
  sed -i 's/\([a-zA-Z_$][a-zA-Z0-9_$]*\)[[:space:]]*:[[:space:]]*[^,)=]*/\1/g' "$tmpfile"
  
  # Remove as Type assertions
  sed -i 's/[[:space:]]*as[[:space:]]\+[^!;,]*//' "$tmpfile"
  sed -i 's/[[:space:]]*as const//' "$tmpfile"
  
  # Remove ReactNode type hints from imports
  sed -i 's/, ReactNode//g' "$tmpfile"
  sed -i 's/ReactNode, //g' "$tmpfile"
  sed -i 's/ReactNode//g' "$tmpfile"
  
  # Remove React.FC and React.ComponentProps types
  sed -i 's/React\.FC<[^>]*>//' "$tmpfile"
  sed -i 's/React\.ComponentProps<[^>]*>//g' "$tmpfile"
  
  # Remove ! (non-null assertion)
  sed -i 's/!\././' "$tmpfile"
  sed -i 's/!$//' "$tmpfile"
  sed -i 's/!)$/)/g' "$tmpfile"
  
  # Replace file with cleaned version
  mv "$tmpfile" "$file"
  echo "Cleaned: $file"
done

echo "TypeScript syntax removal complete!"
