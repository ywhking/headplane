import Attribute from "~/components/attribute";
import { useTranslation } from "~/i18n/client";
import type { PreAuthKey, User } from "~/types";
import { getUserDisplayName } from "~/utils/user";

import ExpireAuthKey from "./dialogs/expire-auth-key";

interface Props {
  authKey: PreAuthKey;
  user: User | null;
}

export default function AuthKeyRow({ authKey, user }: Props) {
  const { t } = useTranslation();
  const createdAt = new Date(authKey.createdAt).toLocaleString();
  const expiration = new Date(authKey.expiration).toLocaleString();
  const isExpired =
    (authKey.used && !authKey.reusable) || new Date(authKey.expiration) < new Date();
  const userDisplay = user ? getUserDisplayName(user) : t("authKeys.tagOnlyParens");

  return (
    <div className="w-full">
      <Attribute name={t("authKeys.attributeKey")} value={authKey.key} />
      <Attribute name={t("authKeys.attributeUser")} value={userDisplay} />
      <Attribute
        name={t("authKeys.attributeReusable")}
        value={authKey.reusable ? t("common.yes") : t("common.no")}
      />
      <Attribute
        name={t("authKeys.attributeEphemeral")}
        value={authKey.ephemeral ? t("common.yes") : t("common.no")}
      />
      <Attribute
        name={t("authKeys.attributeUsed")}
        value={authKey.used ? t("common.yes") : t("common.no")}
      />
      <Attribute name={t("authKeys.attributeCreated")} value={createdAt} />
      <Attribute name={t("authKeys.attributeExpiration")} value={expiration} />
      {!isExpired && user && (
        <div className="mt-2" suppressHydrationWarning>
          <ExpireAuthKey authKey={authKey} user={user} />
        </div>
      )}
    </div>
  );
}
