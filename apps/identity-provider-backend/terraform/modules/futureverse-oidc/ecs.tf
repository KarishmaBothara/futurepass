

resource "aws_ecs_cluster" "cluster" {
  name = "oidc"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}


module "fargate" {
  source  = "umotif-public/ecs-fargate/aws"
  version = "~> 6.7.0"

  name_prefix = "oidc-server"

  vpc_id             = data.aws_vpc.default.id
  private_subnet_ids = data.aws_vpc_endpoint.ecr.subnet_ids
  cluster_id         = aws_ecs_cluster.cluster.id

  wait_for_steady_state = false

  task_container_image = "${var.repository_id}.dkr.ecr.us-west-2.amazonaws.com/futureverse-oidc:${var.image_tag}"

  task_definition_cpu    = 1024
  task_definition_memory = 2048

  task_container_port             = 3000
  task_container_assign_public_ip = true

  desired_count = var.total_replicas

  task_container_environment = {
    NODE_OPTIONS = "--enable-source-maps"
    NODE_ENV     = "production"

    LOGGER_LEVEL                           = var.logger_level
    SEND_GRID_FROM_EMAIL                   = var.sendgrid_from_email
    SEND_GRID_TEMPLATE_ID                  = var.sendgrid_template_id
    FOUNDATION_API_BASE_URL                = var.foundation_api_base_url
    ETH_CHAIN_NAME                         = var.eth_chain_name
    ETH_CHAIN_URL                          = var.eth_chain_url
    ETH_CHAIN_ID                           = var.eth_chain_id
    IDENTITY_CONTRACT                      = var.identity_contract
    GOOGLE_CLIENT_ID                       = var.google_client_id
    FACEBOOK_CLIENT_ID                     = var.facebook_client_id
    OIDC_HOSTNAME                          = var.oidc_hostname
    SIGNER_CLIENT_ID                       = var.signer_client_id
    SIGNER_HOSTNAME                        = var.signer_hostname
    SIGNER_REDIRECT_URI                    = var.signer_redirect_uri
    DEMO_CLIENT_ID                         = var.demo_client_id
    DEMO_REDIRECT_URI                      = var.demo_redirect_uri
    IDENTITY_DASHBOARD_HOSTNAME            = var.dashboard_hostname
    IDENTITY_DASHBOARD_CLIENT_ID           = var.dashboard_client_id
    IDENTITY_DASHBOARD_REDIRECT_URI        = var.dashboard_redirect_uri
    REDIS_URL                              = "${module.redis.endpoint}:${module.redis.port}"
    SACRIFICE_SEEKERS_CONTRACT             = var.sacrifice_seekers_contract
    ASSETS_API_ENDPOINT                    = var.assets_api_endpoint
    ETH_JSON_RPC_URL                       = var.eth_json_rpc_url
    ALLOW_WILDCARDS                        = var.allow_wildcards
    TNL_CHARACTER_CONTRACT                 = var.tnl_character_contract
    GRAPHQL_ENDPOINT                       = var.graphql_endpoint
    ACTIVE_CHALLENGE                       = var.active_challenge
    FUTURESCORE_API_GATEWAY_BASE_URL       = var.futurescore_api_gateway_base_url
    FUTURESCORE_OFFCHAIN_CHALLENGE_ID      = var.futurescore_offchain_challenge_id
    DELEGATED_ACCOUNT_INDEXER_API_BASE_URL = var.delegated_account_indexer_api_base_url
    EVM_CHAIN_ID                           = var.evm_chain_id
    CAPTCHA_IP_RATE_LIMIT_THRESHOLD        = var.captcha_ip_rate_limit_threshold
    CATPCHA_IP_RATE_LIMIT_DURATION         = var.captcha_ip_rate_limit_duration
    CAPTCHA_DOMAIN_NAME                    = var.captcha_domain_name
    TWILIO_SMS_VERIFICATION_SERVICE_ID     = var.twilio_sms_verification_service_id
    TRN_RPCURL_WEBSOCKET                   = var.trn_rpc_url_websocket
    ACCOUNT_LINKER_API                     = var.account_linker_api
    ASSET_REGISTRY_QUEST_EVENT_ENDPOINT    = var.asset_registry_quest_event_endpoint
    XRPL_JSON_PRC_URL                      = var.xrpl_json_prc_url
    FP_CREATION_BATCH_SIZE                 = var.fp_creation_batch_size
  }

  task_container_secrets = [
    {
      name      = "KEYSTORE"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:KEYSTORE::"
    },
    {
      name      = "SESSION_SECRET"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:SESSION_SECRET::"
    },
    {
      name      = "CSRF_SECRET"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:CSRF_SECRET::"
    },
    {
      name      = "SEND_GRID_API_KEY"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:SEND_GRID_API_KEY::"
    },
    {
      # TODO: maybe move this to a separate secret to add more security.
      name      = "ETH_WALLET_KEY"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:ETH_WALLET_KEY::"
    },
    {
      name      = "SIGNER_CLIENT_SECRET"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:SIGNER_CLIENT_SECRET::"
    },
    {
      name      = "DEMO_CLIENT_SECRET"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:DEMO_CLIENT_SECRET::"
    },
    {
      name      = "GOOGLE_CLIENT_SECRET"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:GOOGLE_CLIENT_SECRET::"
    },
    {
      name      = "HCAPTCHA_SECRET_KEY"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:HCAPTCHA_SECRET_KEY::"
    },
    {
      name      = "HCAPTCHA_SITE_KEY"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:HCAPTCHA_SITE_KEY::"
    },
    {
      name      = "FACEBOOK_CLIENT_SECRET"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:FACEBOOK_CLIENT_SECRET::"
    },
    {
      name      = "GOOGLE_RECAPTCHA_SECRET_KEY"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:GOOGLE_RECAPTCHA_SECRET_KEY::"
    },
    {
      name      = "IDENTITY_DASHBOARD_CLIENT_SECRET"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:IDENTITY_DASHBOARD_CLIENT_SECRET::"
    },
    {
      name      = "TWILIO_ACCCOUNT_SID"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:TWILIO_ACCCOUNT_SID::"
    },
    {
      name      = "TWILIO_AUTH_TOKEN"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:TWILIO_AUTH_TOKEN::"
    },
    {
      name      = "ALCHEMY_JSON_PRC_PROVIDER_URL"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:ALCHEMY_JSON_PRC_PROVIDER_URL::"
    },
    {
      name      = "ASSET_REGISTRY_QUEST_EVENT_APIKEY"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:ASSET_REGISTRY_QUEST_EVENT_APIKEY::"
    },
    {
      name      = "LAUNCHDARKLY_SDK_KEY"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:LAUNCHDARKLY_SDK_KEY::"
    },

    {
      name      = "LAUNCHDARKLY_FRONTEND_SDK_KEY"
      valueFrom = "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:LAUNCHDARKLY_FRONTEND_SDK_KEY::"
    },

  ]

  target_groups = [
    {
      target_group_name = "tg-oidc-server"
      container_port    = 3000
    }
  ]

  health_check = {
    port = "traffic-port"
    path = "/health"
  }

  task_stop_timeout = 90

  depends_on = [
    module.alb
  ]
}

data "aws_iam_policy_document" "secrets_manager_read_access" {
  statement {
    effect = "Allow"

    actions = [
      "secretsmanager:GetSecretValue",
      "secretsmanager:DescribeSecret",
      "secretsmanager:ListSecretVersionIds"
    ]

    resources = [
      "${data.aws_secretsmanager_secret.futureverse-oidc.arn}",
      "${data.aws_secretsmanager_secret.futureverse-oidc.arn}:*"
    ]
  }
}

resource "aws_iam_role_policy" "ecs_task_execution_role" {
  role   = module.fargate.execution_role_name
  policy = data.aws_iam_policy_document.secrets_manager_read_access.json
}

resource "aws_iam_policy" "ecs_task_dynamodb_access" {
  name = "ecs-task-dynamodb-access"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = [
          "dynamodb:*"
        ]
        Effect = "Allow"
        Resource = [
          "${resource.aws_dynamodb_table.futureverse-oauth.arn}",
          "${resource.aws_dynamodb_table.futureverse-oauth.arn}/*",
          "${resource.aws_dynamodb_table.futureverse-user.arn}",
          "${resource.aws_dynamodb_table.futureverse-user.arn}/*",
          "${resource.aws_dynamodb_table.futureverse-quest-completion.arn}",
          "${resource.aws_dynamodb_table.futureverse-quest-completion.arn}/*"
        ]
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "ecs_task_dynamodb_access" {
  policy_arn = aws_iam_policy.ecs_task_dynamodb_access.arn
  role       = module.fargate.task_role_name
}
