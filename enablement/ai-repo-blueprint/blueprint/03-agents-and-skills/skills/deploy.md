# Deploy

## When to Use

When code is ready to ship to a staging or production environment.

## Phases

### Phase 1: Pre-Deploy Checks

1. Confirm the branch is up to date with main/master
2. Run the full test suite: `{{TEST_CMD}}`
3. Run the linter: `{{LINT_CMD}}`
4. Run type checking if available: `{{TYPECHECK_CMD}}`
5. If any checks fail, stop and fix before proceeding

### Phase 2: Build

1. Run the production build: `{{BUILD_CMD}}`
2. Verify the build output looks correct (no warnings treated as errors)
3. Check the build size if relevant (compare against previous build)

### Phase 3: Deploy

1. Deploy to the target environment: `{{DEPLOY_CMD}}`
2. Wait for the deployment to complete
3. Check deployment logs for errors

### Phase 4: Verify

1. Hit the health check endpoint: `{{HEALTH_CHECK_URL}}`
2. Verify the deployed version matches what was just built
3. Test one or two user-facing flows manually or with smoke tests
4. Check error monitoring for new exceptions (if available)

### Phase 5: Report

1. Note the deployment in progress tracking
2. If the deploy fails, capture the error and rollback: `{{ROLLBACK_CMD}}`
3. Report the outcome: success with deployed version, or failure with error details

## Done When

- The new version is live and responding to requests
- Health checks pass
- No new errors in monitoring
- Deployment is noted in progress tracking

## Rollback Plan

If something goes wrong after deploy:

1. Run: `{{ROLLBACK_CMD}}`
2. Verify the previous version is restored
3. Document what went wrong for investigation
