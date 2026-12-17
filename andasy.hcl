# andasy.hcl app configuration file generated for ninceschool on Wednesday, 15-Apr-26 11:57:06 SAST
#
# See https://github.com/quarksgroup/andasy-cli for information about how to use this file.

app_name = "ninceschool"

app {

  env = {}

  port = 3000

  primary_region = "kgl"

  compute {
    cpu      = 1
    memory   = 256
    cpu_kind = "shared"
  }

  process {
    name = "ninceschool"
  }

}
