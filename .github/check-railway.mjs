// A successful CLI login on a laptop does not validate the CI project token.
// Never print request headers, response payloads or thrown network errors.
const { RAILWAY_TOKEN: token, SITE_PROJECT, SITE_ENVIRONMENT } = process.env;
function fail(message) {
  console.error('::error::' + message);
  process.exit(1);
}

if (!token?.trim()) fail('Missing RAILWAY_TOKEN in the Action secrets of this repository.');
if (!SITE_PROJECT || !SITE_ENVIRONMENT) fail('The production target is missing.');
const response = await fetch('https://backboard.railway.com/graphql/v2', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Project-Access-Token': token },
  body: JSON.stringify({ query: 'query CheckRelease { projectToken { projectId environmentId } }' }),
  redirect: 'error',
  signal: AbortSignal.timeout(15000),
}).catch(() => fail('Could not reach Railway to check deployment permissions.'));
const body = await response.json().catch(() => null);
if ([401, 403].includes(response.status) || body?.errors?.some(error =>
  /unauthori[sz]ed|not authori[sz]ed|forbidden|invalid (project )?token/i.test(error.message))) {
  fail('Railway rejected the project token. Check the production token in Railway project settings and update the RAILWAY_TOKEN repository secret.');
}
if (!response.ok || body?.errors?.length || !body?.data?.projectToken) {
  fail('Railway could not confirm access (HTTP ' + response.status + '). Check API availability before rotating credentials.');
}
const { projectId, environmentId } = body.data.projectToken;
if (projectId !== SITE_PROJECT || environmentId !== SITE_ENVIRONMENT) {
  fail('The Railway token belongs to a different project or environment. Stopping before upload.');
}
console.log('Railway confirmed the project token for the expected production environment.');
