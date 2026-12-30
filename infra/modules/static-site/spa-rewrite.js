// Runs at the CloudFront edge on every viewer request.
//
// Terraform puts one line above this file: var CANONICAL_HOST = "..." (or null).
// When it is set, a request for any other host name (the bare domain, or the
// cloudfront.net address) gets a 301 to the same path on CANONICAL_HOST.
//
// Page routes like /blog/migrating-to-aws have no file in the bucket, so they
// are rewritten to /index.html and React Router takes over in the browser.
// Anything that looks like a file (has a dot in its last segment) is left
// alone, so a missing /assets/old.js still returns a real 404.

/* global CANONICAL_HOST */

// eslint-disable-next-line no-unused-vars
function handler(event) {
  var request = event.request;
  var host = request.headers.host ? request.headers.host.value : "";

  if (CANONICAL_HOST && host !== CANONICAL_HOST) {
    return {
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: {
        location: {
          value:
            "https://" +
            CANONICAL_HOST +
            request.uri +
            queryString(request.querystring),
        },
      },
    };
  }

  var lastSegment = request.uri.split("/").pop();

  if (lastSegment.indexOf(".") === -1) {
    request.uri = "/index.html";
  }

  return request;
}

// CloudFront Functions hand over the query string as an object, so it has to
// be put back together for the redirect.
function queryString(querystring) {
  var parts = [];

  for (var key in querystring) {
    var entry = querystring[key];
    var values = entry.multiValue ? entry.multiValue : [entry];

    for (var i = 0; i < values.length; i++) {
      parts.push(values[i].value === "" ? key : key + "=" + values[i].value);
    }
  }

  return parts.length ? "?" + parts.join("&") : "";
}
