# helper script loads the dashboard with the latest libraries

pnpm run build:all --parallel=10
cd dist/libs || exit

cd react-sdk || exit
r_sdk=$(yalc publish)
r_sdk_version=${r_sdk%*" published in store."}

cd ../component-library || exit
c_lib=$(yalc publish)
yalc push
c_lib_version=${c_lib%*" published in store."}

cd ../experience-sdk || exit
e_sdk=$(yalc publish)
yalc push
e_sdk_version=${e_sdk%*" published in store."}

cd ../react-sdk || exit
r_sdk=$(yalc publish)
yalc push
r_sdk_version=${r_sdk%*" published in store."}

cd ../identity-contract-bindings || exit
i_c_b=$(yalc publish)
yalc push
i_c_b_version=${i_c_b%*" published in store."}

cd ../oidc-client || exit
o_c=$(yalc publish)
yalc push
o_c_version=${o_c%*" published in store."}

cd ../rpc-kit || exit
rpc_k=$(yalc publish)
yalc push
rpc_k_version=${rpc_k%*" published in store."}

cd ../stateboss || exit
s_b=$(yalc publish)
yalc push
s_b_version=${s_b%*" published in store."}

cd ../../../../fv-identity-monorepo/ || exit

rm -rf node_modules/.cache
rm -rf apps/futureverse-identity-dashboard/.next

yalc add $r_sdk_version
yalc add $c_lib_version
yalc add $e_sdk_version
yalc add $i_c_b_version
yalc add $o_c_version
yalc add $rpc_k_version
yalc add $s_b_version

yarn dev:dashboard


# Print the captured output (if desired)
# echo "$yalc_publish_output"
# cd dist/libs/react-sdk && yalc push && cd .. && cd .. && cd .. && cd .. && cd fv-identity-monorepo && rm -rf apps/futureverse-identity-dashboard/.next && yarn dev:dashboard