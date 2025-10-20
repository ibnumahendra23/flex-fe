#!/bin/bash

# Git Commit Report Generator
# Usage: ./git-report.sh [number_of_commits]

COMMITS=${1:-20}  # Default 20 commits if no argument provided

echo "Generating commit report for last $COMMITS commits..."
echo ""

git log --pretty=format:"%ad|%s" --date=format:"%d %B %Y" -$COMMITS | awk -F'|' '
BEGIN { 
    current_date = ""
    months["January"]="Januari"; months["February"]="Februari"; months["March"]="Maret"
    months["April"]="April"; months["May"]="Mei"; months["June"]="Juni"
    months["July"]="Juli"; months["August"]="Agustus"; months["September"]="September"
    months["October"]="Oktober"; months["November"]="November"; months["December"]="Desember"
}
{
    date = $1
    message = $2
    
    # Convert to Indonesian month names
    split(date, parts, " ")
    day = parts[1]
    month = parts[2]
    year = parts[3]
    indo_date = day " " months[month] " " year
    
    if (date != current_date) {
        if (current_date != "") print ""
        print indo_date
        current_date = date
    }
    print "- " message
}'