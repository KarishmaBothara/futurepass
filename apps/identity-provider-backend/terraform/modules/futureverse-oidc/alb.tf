module "alb" {
  source  = "umotif-public/alb/aws"
  version = "~> 2.1.0"

  name_prefix        = "oidc-server"
  load_balancer_type = "application"
  idle_timeout       = 120
  internal           = false
  vpc_id             = data.aws_vpc.default.id
  subnets            = data.aws_subnet_ids.public.ids
}

resource "aws_lb_listener" "alb_80" {
  load_balancer_arn = module.alb.arn
  port              = "443"
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-2016-08"
  certificate_arn   = aws_acm_certificate.cert.arn

  default_action {
    type             = "forward"
    target_group_arn = module.fargate.target_group_arn[0]
  }
}

# uncomment the following rule once we know which frontends need to be blocked
# resource "aws_lb_listener_rule" "deny_backend" {
#   listener_arn = aws_lb_listener.alb_80.arn
#   priority     = 100

#   action {
#     type = "fixed-response"
#     fixed_response {
#       content_type = "text/plain"
#       message_body = "403: Forbidden"
#       status_code  = "403"
#     }
#   }

#   condition {
#     host_header {
#         values = var.backend_denied_hosts
#     }
#   }

#   condition {
    
#     # please refers to https://github.com/panva/node-oidc-provider/blob/main/docs/README.md#routes
    
#     /**
#      *    
#      *   {
#           authorization: '/auth',
#           backchannel_authentication: '/backchannel',
#           code_verification: '/device',
#           device_authorization: '/device/auth',
#           end_session: '/session/end',
#           introspection: '/token/introspection',
#           jwks: '/jwks',
#           pushed_authorization_request: '/request',
#           registration: '/reg',
#           revocation: '/token/revocation',
#           token: '/token',
#           userinfo: '/me'
#         }
#      *
#      */

#     path_pattern {
#         values = [
#           "/auth*", 
#           "/backchannel*", 
#           "/device*", 
#           "/session*", 
#           "/token*", 
#           "/jwks*", 
#           "/request*", 
#           "/reg*", 
#           "/me*",
#           "/manageclients*"
#         ]
#     }
#   }
# }

output "alb_dns_name" {
  value = module.alb.dns_name
}

output "alb_zone_id" {
  value = module.alb.zone_id
}

output "alb_listener_arn" {
  value = aws_lb_listener.alb_80.arn
}
