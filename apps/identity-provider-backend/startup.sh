#!/bin/sh

configure_file="apps/identity-provider-backend/docker-compose.yaml"

if [ "$#" -eq  "0" ]
   then
     echo "No configuration file provided, use the default"
 else
     configure_file=$1
 fi

if which docker-compose >/dev/null; then
    docker-compose -f $configure_file up -d

    apps/identity-provider-backend/oidc-dev.sh
    pnpm exec nx build identity-provider-frontend --configuration=development
    pnpm exec nx serve identity-provider-backend
else
    echo "please install docker-compose first"
fi



