
variable "hcp_project_id" {
  sensitive = false
  type      = string
  default   = ""
}

variable "vercel_api_token" {
  sensitive = true
  type      = string
  default   = ""
}

variable "vercel_team_id" {
  sensitive = false
  type      = string
}


variable "GCP_CREDENTIALS" {
  sensitive = true
  type      = string
  default   = ""
}

variable "google_project_id" {
  sensitive = false
  type      = string
  default   = "vandiessen"
}

variable "google_project_region" {
  sensitive = false
  type      = string
  default   = "europe-west1-c"
}

# Created by hand in the Cloud console (Google Maps Platform > Map management):
# Map IDs have no API, so Terraform can't manage them. Not a secret, it ships
# in the client bundle.
variable "GOOGLE_MAPS_MAP_ID" {
  sensitive = false
  type      = string
  default   = "d5aa15aae23f6ad2b651144e"

  validation {
    condition     = length(trimspace(var.GOOGLE_MAPS_MAP_ID)) > 0
    error_message = "GOOGLE_MAPS_MAP_ID must not be empty; advanced markers need a real Map ID."
  }
}

variable "DATOCMS_READONLY_TOKEN" {
  sensitive = false
  type      = string
  default   = "value"
}

# Shared with the DatoCMS webhook, which sends it as "Authorization: Bearer <secret>".
# Generate one with: openssl rand -hex 32
variable "REVALIDATE_SECRET" {
  sensitive = true
  type      = string

  validation {
    condition     = length(var.REVALIDATE_SECRET) >= 32
    error_message = "REVALIDATE_SECRET must be at least 32 characters long."
  }
}

variable "TFC_CONFIGURATION_VERSION_GIT_COMMIT_SHA" {
  type    = string
  default = ""
}
variable "TFC_CONFIGURATION_VERSION_GIT_TAG" {
  type    = string
  default = ""
}

variable "TFC_CONFIGURATION_VERSION_GIT_BRANCH" {
  type    = string
  default = ""
}

locals {
  env_targets = ["preview", "production"]
  repo_root   = abspath("..")

  # Shared by every app so no project is created with an empty variable set,
  # which the Vercel API rejects.
  shared_environment_variables = [
    {
      key       = "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY"
      value     = google_apikeys_key.maps.key_string
      target    = local.env_targets
      sensitive = false
    },
    {
      key       = "NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID"
      value     = var.GOOGLE_MAPS_MAP_ID
      target    = local.env_targets
      sensitive = false
    },
    {
      key       = "NEXT_PUBLIC_DATOCMS_READONLY_TOKEN"
      value     = var.DATOCMS_READONLY_TOKEN
      target    = local.env_targets
      sensitive = false
    },
  ]
}

moved {
  from = vercel_project.lundi
  to   = module.lundi.vercel_project.app
}

moved {
  from = vercel_deployment.lundi
  to   = module.lundi.vercel_deployment.app
}

moved {
  from = vercel_project_deployment_retention.lundi
  to   = module.lundi.vercel_project_deployment_retention.app
}

moved {
  from = vercel_project_environment_variables.lundi
  to   = module.lundi.vercel_project_environment_variables.app
}

moved {
  from = vercel_project.example
  to   = module.example.vercel_project.app
}

moved {
  from = vercel_deployment.example
  to   = module.example.vercel_deployment.app
}

moved {
  from = vercel_project_deployment_retention.example
  to   = module.example.vercel_project_deployment_retention.app
}

moved {
  from = vercel_project_environment_variables.example
  to   = module.example.vercel_project_environment_variables.app
}

