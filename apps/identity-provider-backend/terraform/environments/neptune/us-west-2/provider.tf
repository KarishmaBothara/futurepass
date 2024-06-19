terraform {
  required_version = "~> 1.3.4"

  backend "s3" {
    bucket         = "futureverse-terraform-identity-neptune"
    dynamodb_table = "terraform-locks-neptune"
    key            = "identity-monorepo"
    region         = "us-west-2"
    encrypt        = true
    acl            = "bucket-owner-full-control"
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 4.0"
    }
  }
}

provider "aws" {
  region              = "us-west-2"
  allowed_account_ids = ["471112584012"]
  default_tags {
    tags = {
      CostCenter = "futureverse-identity-oidc"
    }
  }
}

