data "aws_route53_zone" "domain" {
  name = var.zone_name
}

resource "aws_route53_record" "oidc" {
  zone_id = data.aws_route53_zone.domain.zone_id
  name    = var.domain_name
  type    = "A"

  alias {
    name                   = module.alb.dns_name
    zone_id                = module.alb.zone_id
    evaluate_target_health = true
  }
}
