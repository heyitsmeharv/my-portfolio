locals {
  # Error code => the static page served for it (from public/ in the repo) and
  # how long CloudFront caches the error. 5xx is kept short so a transient
  # origin problem clears quickly.
  error_pages = {
    404 = { page = "/404.html", cache_seconds = 60 }
    500 = { page = "/500.html", cache_seconds = 10 }
    502 = { page = "/502.html", cache_seconds = 10 }
    503 = { page = "/503.html", cache_seconds = 10 }
    504 = { page = "/504.html", cache_seconds = 10 }
  }
}
