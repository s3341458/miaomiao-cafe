#!/usr/bin/env bash
set -euo pipefail
export AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=''
site=https://cat-cafe.theyucheng.com
test "$(aws sts get-caller-identity --query Account --output text)" = 340854501236
outputs=$(aws cloudformation describe-stacks --stack-name miaomiao-cafe --query 'Stacks[0].Outputs' --output json)
value() { jq -er --arg key "$1" '.[] | select(.OutputKey == $key) | .OutputValue' <<< "$outputs"; }
test "$(value SiteUrl)" = "$site/"
bucket=$(value ContentBucket)
distribution=$(value DistributionId)
test -s out/index.html
test -s out/index.txt
test -s out/icon.png

download=$(mktemp)
trap 'rm -f "$download"' EXIT
verify() {
  curl -fsS --retry 5 --retry-delay 4 --retry-all-errors --max-time 30 "$site/$1" -o "$download"
  cmp "$download" "$2"
}

# Content-addressed files first. Cached pages can still use the previous release.
for dir in _next art; do
  aws s3 cp "out/$dir/" "s3://$bucket/$dir/" --recursive --only-show-errors \
    --cache-control 'public,max-age=31536000,immutable'
done
for file in out/art/*/cafe.webp out/art/*/pet0.webp "$(find out/_next/static -name '*.js' -print -quit)"; do
  test -s "$file"
  verify "${file#out/}" "$file"
done
for file in out/icon.png out/index.txt out/__next*.txt out/index.html; do
  aws s3 cp "$file" "s3://$bucket/${file#out/}" --only-show-errors \
    --cache-control 'public,max-age=0,must-revalidate'
done
id=$(aws cloudfront create-invalidation --distribution-id "$distribution" \
  --paths '/' '/index.html' '/index.txt' '/__next*' '/icon.png*' --query Invalidation.Id --output text)
aws cloudfront wait invalidation-completed --distribution-id "$distribution" --id "$id"
verify '' out/index.html
verify index.html out/index.html
verify icon.png out/icon.png
