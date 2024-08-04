variable "image_tag" {
  type        = string
  description = "tag of the image to deploy"
}

locals {
  oidc_cdn_record_weight = 255 # between 0 and 255
  pass_online_domain     = "passonline.dev"
}

module "futureverse-oidc" {
  source = "../../../modules/futureverse-oidc"

  repository_id = "267797773052"
  image_tag     = var.image_tag

  # base config
  zone_name               = "futureverse.dev"
  domain_name             = "login.futureverse.dev"
  captcha_domain_name     = "login.futureverse.dev" # "login.${local.pass_online_domain}"
  extra_domain_name       = "login.${local.pass_online_domain}"
  extra_zone_id           = data.aws_route53_zone.extra_domain.zone_id
  oidc_hostname           = "https://login.futureverse.dev" # "https://login.${local.pass_online_domain}"
  sendgrid_from_email     = "verify@futureverse.cloud"
  sendgrid_template_id    = "d-78f913c0d8c7473fa9fe4e158134b745"
  foundation_api_base_url = "https://foundation.futureverse.dev"
  logger_level            = "debug"
  oidc_cdn_record_weight  = local.oidc_cdn_record_weight

  # chain config
  eth_chain_name    = "porcini"
  eth_chain_url     = "https://porcini.au.rootnet.app"
  eth_chain_id      = 7672
  identity_contract = "0x3d33e2bf871c699E4fdd760a2a222ed98B3e258e"

  # 3rd-party idps
  google_client_id = "913547680811-5n0fp27u2mfo6560bghsgkf3alq3oj3b.apps.googleusercontent.com"

  facebook_client_id = "773222384748424"

  twitter_client_id = "QVNxWVVHbGlOMDJnOXpBUzl0Q2U6MTpjaQ"

  tiktok_client_id = "sbawrbbvm9tzgly9sx"

  # well-known clients
  signer_client_id       = "signer"
  signer_hostname        = "https://signer.futureverse.dev"
  signer_redirect_uri    = "https://signer.futureverse.dev/api/auth/callback/fv"
  demo_client_id         = "demo"
  demo_redirect_uri      = "https://identity-demo.futureverse.dev/api/auth/callback/fv"
  dashboard_hostname     = "https://identity-dashboard.futureverse.dev"
  dashboard_client_id    = "dashboard"
  dashboard_redirect_uri = "https://identity-dashboard.futureverse.dev/login,https://futureverse-identity-dashboard-*.vercel.app/login"

  # allow using wildcards in the redirect url
  allow_wildcards = true

  # ...
  sacrifice_seekers_contract = "0x8CF70100EE87a3105a4Db1b5a941E3e43B004a94"
  assets_api_endpoint        = "https://7rgzpu19d7.execute-api.us-west-2.amazonaws.com"
  eth_json_rpc_url           = "https://mainnet.infura.io/v3/1e16cc5434fe45ae92b96e3e43f17a1b"

  # TNL Contracts
  tnl_character_contract = "0x6bCa6de2dbDc4E0d41f7273011785ea16Ba47182"
  graphql_endpoint       = "https://adx1wewtnh.execute-api.us-west-2.amazonaws.com/api/graphql"

  # Active challenge
  active_challenge                  = "OFF-CHAIN-FUTURESCORE-QUEST"
  futurescore_api_gateway_base_url  = "https://pljs0td9ya.execute-api.us-west-2.amazonaws.com"
  futurescore_offchain_challenge_id = "off-chain:futurepass:futurepass-quest-1d4ffb85-e71a-42f5-85f8-10b6565436ab:FuturescoreOnboarding"

  # Delegated account indexer api base url
  delegated_account_indexer_api_base_url = "https://account-indexer.api.futurepass.futureverse.dev/"
  evm_chain_id                           = 11155111

  # rate limit
  captcha_ip_rate_limit_threshold = 9999
  captcha_ip_rate_limit_duration  = 43200000 // 1000 * 60 * 60 * 12

  # twilio
  twilio_sms_verification_service_id = "VA2026934f26301f8de7eca61b1171012f"

  trn_rpc_url_websocket = "wss://porcini.rootnet.app/ws"
  account_linker_api    = "https://account-linker.api.futurepass.futureverse.dev"

  asset_registry_quest_event_endpoint = "https://p4m8w2ju3d.execute-api.us-west-2.amazonaws.com"

  xrpl_json_prc_url = "wss://s.devnet.rippletest.net:51233"

  fp_creation_batch_size = 450
  total_replicas         = 3

  backend_denied_hosts = []
}


### Resources to add extra domain

data "aws_route53_zone" "extra_domain" {
  name = local.pass_online_domain
}

resource "aws_route53_record" "extra_domain" {
  zone_id = data.aws_route53_zone.extra_domain.zone_id
  name    = "login.${local.pass_online_domain}"
  type    = "A"

  weighted_routing_policy {
    weight = 255 - local.oidc_cdn_record_weight
  }

  set_identifier = "login-passonline-elb"

  alias {
    name                   = module.futureverse-oidc.alb_dns_name
    zone_id                = module.futureverse-oidc.alb_zone_id
    evaluate_target_health = true
  }
}

module "acm" {
  source  = "terraform-aws-modules/acm/aws"
  version = "~> 5.0"

  domain_name = "login.${local.pass_online_domain}"
  zone_id     = data.aws_route53_zone.extra_domain.zone_id

  validation_method = "DNS"

  subject_alternative_names = []

  wait_for_validation = true

  tags = {
    Name = "oidc-cert"
  }
}

resource "aws_lb_listener_certificate" "extra_domain" {
  listener_arn    = module.futureverse-oidc.alb_listener_arn
  certificate_arn = module.acm.acm_certificate_arn
}

module "futerepass-cdn" {
  source       = "../../../modules/futurepass-cdn"
  account_name = "preview"
  domain_config = {
    root_domain_name = local.pass_online_domain
    subdomain_name   = "cdn"
  }

  providers = {
    aws.us-east-1 = aws.us-east-1
  }
}
