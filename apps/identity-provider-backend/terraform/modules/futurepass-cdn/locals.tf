locals {
  bucket_name = "${var.account_name}--futurepass-customer-web-assets"
  domain_name = "${var.domain_config.subdomain_name}.${var.domain_config.root_domain_name}"
}
