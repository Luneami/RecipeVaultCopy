#! /bin/bash
set -e
# This is used to initialize the database users.

# Used for docker-compose (maybe also podman-compose)
SECRETS_PATH=/run/secrets

RV_SERVERAUTH_PASS=$(cat "${SECRETS_PATH}"/serverauth_pass)
RV_SERVERRECIPE_PASS=$(cat "${SECRETS_PATH}"/serverrecipe_pass)
RV_ROOT_PASS=$(cat "${SECRETS_PATH}"/root_pass)

ls "${SECRETS_PATH}"

mariadb \
  --protocol=socket \
  -u root \
  -p"${RV_ROOT_PASS}" \
  <<EOF

-- Set up auth user
-- Note: Please fill in the password (where it says FILL_ME_PLEASE), and use it for authentication in private/do-login-dbconn.php
create user serverauth@'%' identified by '${RV_SERVERAUTH_PASS}';

grant select, update, insert, delete on RecipeVault.AuthTable to serverauth@'%';
grant execute on procedure RecipeVault.add_user to serverauth@'%';
grant execute on procedure RecipeVault.check_pass to serverauth@'%';
grant execute on function RecipeVault.lookup_user to serverauth@'%';

-- Set up lookup user

-- Note: Please fill in the password (where it says FILL_ME_PLEASE), and use it for authentication in private/do-recipe-dbconn.php
create user if not exists serverrecipe@'%'
identified by '${RV_SERVERRECIPE_PASS}';

alter user serverrecipe@'%'
identified by '${RV_SERVERRECIPE_PASS}';

-- Allow viewing non-sensitive data about users present
grant select (UserId, EmailAddr) on RecipeVault.AuthTable to serverrecipe@'%';
-- Recipes, RecipeData, Ingredients, RecipeIngredients
grant select, update, insert, delete on RecipeVault.Recipes to serverrecipe@'%';
grant select, update, insert, delete on RecipeVault.RecipeData to serverrecipe@'%';
grant select, update, insert, delete on RecipeVault.Ingredients to serverrecipe@'%';
grant select, update, insert, delete on RecipeVault.RecipeIngredients to serverrecipe@'%';
-- Allows using the functions and procedures
grant execute on function RecipeVault.recipe_new_revision to serverrecipe@'%';
grant execute on function RecipeVault.recipe_latest_revision to serverrecipe@'%';
grant execute on function RecipeVault.ingredient_id to serverrecipe@'%';
grant execute on function RecipeVault.lookup_user to serverrecipe@'%';
grant execute on procedure RecipeVault.build_recipe_json to serverrecipe@'%';

EOF
