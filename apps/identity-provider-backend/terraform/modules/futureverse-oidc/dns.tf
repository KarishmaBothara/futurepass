data "aws_route53_zone" "domain" {
  name = var.zone_name
}

resource "aws_route53_record" "oidc" {
  zone_id = data.aws_route53_zone.domain.zone_id
  name    = var.domain_name
  type    = "A"

  weighted_routing_policy {
    weight = 255 - var.oidc_cdn_record_weight
  }

  set_identifier = "login-futureverse-elb"

  alias {
    name                   = module.alb.dns_name
    zone_id                = module.alb.zone_id
    evaluate_target_health = true
  }
}

resource "aws_route53_record" "oidc-cdn" {
  zone_id = data.aws_route53_zone.domain.zone_id
  name    = var.domain_name
  type    = "A"

  weighted_routing_policy {
    weight = var.oidc_cdn_record_weight
  }

  set_identifier = "login-futureverse-cdn"

  alias {
    name                   = module.cloudfront.cloudfront_distribution_domain_name
    zone_id                = "Z2FDTNDATAQYW2" # The hosted zone ID for Cloudfront https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/aws-properties-route53-recordsetgroup-aliastarget.html
    evaluate_target_health = false            # CloudFront does not return health checks
  }
}

resource "aws_route53_record" "oidc-cdn-extra" {
  zone_id = var.extra_zone_id
  name    = var.extra_domain_name
  type    = "A"

  weighted_routing_policy {
    weight = var.oidc_cdn_record_weight
  }

  set_identifier = "login-passonline-cdn"

  alias {
    name                   = module.cloudfront.cloudfront_distribution_domain_name
    zone_id                = "Z2FDTNDATAQYW2" # The hosted zone ID for Cloudfront https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/aws-properties-route53-recordsetgroup-aliastarget.html
    evaluate_target_health = false            # CloudFront does not return health checks
  }
}
