#!/bin/bash

# PR Generator Script for Pull Shark Achievement
# Creates and merges PRs automatically to reach gold tier (1024 PRs)

set -e

# Configuration
START=${1:-1}
COUNT=${2:-10}
END=$((START + COUNT - 1))
DELAY=${3:-2}  # Seconds between PRs
BASE_BRANCH="master"
TIMESTAMPS_FILE="_sass/_timestamps.scss"

echo "=== Pull Shark PR Generator ==="
echo "Creating PRs from $START to $END ($COUNT total)"
echo "Delay between PRs: ${DELAY}s"
echo ""

# Ensure we're on the base branch and up to date
git checkout $BASE_BRANCH
git pull origin $BASE_BRANCH

for i in $(seq $START $END); do
    BRANCH_NAME="pr-update-$i"

    echo "--- PR $i of $END ---"

    # Create and switch to new branch
    git checkout -b "$BRANCH_NAME" $BASE_BRANCH

    # Make a small change - append timestamp to SCSS file
    echo "/* Build #$i - $(date -u +"%Y-%m-%dT%H:%M:%SZ") */" >> "$TIMESTAMPS_FILE"

    # Commit the change
    git add "$TIMESTAMPS_FILE"
    git commit -m "Build update #$i"

    # Push the branch
    git push -u origin "$BRANCH_NAME"

    # Create PR and merge it
    PR_URL=$(gh pr create --title "Build update #$i" --body "Automated build update #$i" --base $BASE_BRANCH --head "$BRANCH_NAME")
    echo "Created PR: $PR_URL"

    # Merge the PR
    gh pr merge "$BRANCH_NAME" --merge --delete-branch
    echo "Merged and deleted branch"

    # Return to base branch and update
    git checkout $BASE_BRANCH
    git pull origin $BASE_BRANCH

    echo "PR $i completed!"
    echo ""

    # Rate limiting delay
    if [ $i -lt $END ]; then
        sleep $DELAY
    fi
done

echo "=== Completed! Created $COUNT PRs (from $START to $END) ==="
