// Runs at the CloudFront edge on every viewer response, only on sites with
// noindex set (beta). Tells search engines not to list this copy of the site.
//
// This is a function rather than a header in the response headers policy
// because CloudFront's flat-rate Free plan doesn't allow custom headers
// policies. The static error pages carry their own <meta name="robots">.

// eslint-disable-next-line no-unused-vars
function handler(event) {
  var response = event.response;
  response.headers["x-robots-tag"] = { value: "noindex, nofollow" };
  return response;
}
