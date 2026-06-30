#!/usr/bin/env python3
"""
Sunzohor E-Commerce Catalog Validator (Layer 3: Execution)
Verifies that the javascript product database (assets/js/products.js) 
conforms to the strict schema rules.
"""

import os
import re
import sys
import json

def main():
    js_path = os.path.join(os.path.dirname(__file__), "..", "assets", "js", "products.js")
    if not os.path.exists(js_path):
        print(f"Error: Products catalog not found at {js_path}")
        sys.exit(1)

    print(f"Validating catalog at: {os.path.abspath(js_path)}")

    with open(js_path, "r", encoding="utf-8") as f:
        content = f.read()

    # Find the products list
    # We will search for the array contents between `const PRODUCTS = [` and `];`
    match = re.search(r"const PRODUCTS = \[(.*?)\];\s*/\*", content, re.DOTALL)
    if not match:
        # Try alternate pattern
        match = re.search(r"const PRODUCTS = \[(.*?)\];", content, re.DOTALL)

    if not match:
        print("Error: Could not locate 'const PRODUCTS = [...];' in products.js")
        sys.exit(1)

    # Let's parse the products array
    # Since it's Javascript, we can do some simple parsing or convert it to standard JSON by cleaning it up
    array_content = match.group(1).strip()
    
    # We'll use a simpler, robust approach: extract individual object blocks {...}
    # using brace matching or regex.
    object_strings = re.findall(r"\{[^{}]*?\}", array_content, re.DOTALL)
    
    # In case there are nested structures (e.g., features list inside of arrays), simple regex {[^}]*} might miss it.
    # Let's count braces instead to extract objects correctly.
    objects = []
    current_obj = []
    brace_count = 0
    in_object = False

    for char in array_content:
        if char == '{':
            brace_count += 1
            in_object = True
        if in_object:
            current_obj.append(char)
        if char == '}':
            brace_count -= 1
            if brace_count == 0:
                objects.append("".join(current_obj))
                current_obj = []
                in_object = False

    if not objects:
        print("Error: No product objects found in the PRODUCTS array.")
        sys.exit(1)

    print(f"Found {len(objects)} products. Validating schema...")

    errors = []
    product_ids = set()

    for idx, obj_str in enumerate(objects):
        product_num = idx + 1
        
        # Clean up Javascript object to make it parseable as JSON (roughly)
        # 1. Quote unquoted keys
        # 2. Convert single quotes to double quotes for strings
        # 3. Remove trailing commas
        cleaned = obj_str
        
        # Extract fields via regex as it's safer and less prone to minor JSON conversion issues
        id_m = re.search(r"id:\s*['\"]([^'\"]+)['\"]", cleaned)
        name_m = re.search(r"name:\s*['\"]([^'\"]+)['\"]", cleaned)
        price_m = re.search(r"price:\s*(\d+(\.\d+)?)", cleaned)
        category_m = re.search(r"category:\s*['\"]([^'\"]+)['\"]", cleaned)
        rating_m = re.search(r"rating:\s*(\d+(\.\d+)?)", cleaned)
        reviews_m = re.search(r"reviews:\s*(\d+)", cleaned)
        features_m = re.search(r"features:\s*\[(.*?)\]", cleaned, re.DOTALL)

        p_id = id_m.group(1) if id_m else None
        p_name = name_m.group(1) if name_m else None

        label = f"Product #{product_num} (ID: {p_id or 'UNKNOWN'}, Name: {p_name or 'UNKNOWN'})"

        # Validate ID
        if not p_id:
            errors.append(f"{label}: Missing 'id' field")
        else:
            if p_id in product_ids:
                errors.append(f"{label}: Duplicate product ID '{p_id}' found")
            product_ids.add(p_id)

        # Validate Name
        if not p_name:
            errors.append(f"{label}: Missing 'name' field")

        # Validate Category
        if not category_m:
            errors.append(f"{label}: Missing 'category' field")
        else:
            cat = category_m.group(1)
            if cat not in ["car", "baby"]:
                errors.append(f"{label}: Invalid category '{cat}' (must be 'car' or 'baby')")

        # Validate Price
        if not price_m:
            errors.append(f"{label}: Missing 'price' field")
        else:
            price = float(price_m.group(1))
            if price <= 0:
                errors.append(f"{label}: Price must be greater than 0 (found {price})")

        # Validate Rating
        if not rating_m:
            errors.append(f"{label}: Missing 'rating' field")
        else:
            rating = float(rating_m.group(1))
            if not (0 <= rating <= 5):
                errors.append(f"{label}: Rating must be between 0.0 and 5.0 (found {rating})")

        # Validate Reviews count
        if not reviews_m:
            errors.append(f"{label}: Missing 'reviews' count")

        # Validate Features
        if not features_m:
            errors.append(f"{label}: Missing 'features' list")
        else:
            features_content = features_m.group(1).strip()
            feature_lines = [line.strip() for line in features_content.split(",") if line.strip()]
            if len(feature_lines) < 2:
                errors.append(f"{label}: Should have at least 2 features in the features array")

    print("\n--- Validation Results ---")
    if errors:
        print(f"❌ Validation FAILED with {len(errors)} error(s):")
        for err in errors:
            print(f"  - {err}")
        sys.exit(1)
    else:
        print(f"✅ Validation PASSED! All {len(objects)} products are syntactically and logically valid.")
        sys.exit(0)

if __name__ == "__main__":
    main()
