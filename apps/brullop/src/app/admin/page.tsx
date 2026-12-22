import { env } from "@mono/utils";
import { redirect } from "next/navigation";
import React from "react";

import { Content } from "../../layouts/content";
import { getMarker } from "../../utils/getDocRef";
import { loginCheck } from "../../utils/loginCheck";

export default async function Page() {
  const decodedToken = await loginCheck();

  // Anyone can sign up with any address, so only a verified one counts.
  if (!decodedToken.email_verified || decodedToken.email !== env.adminEmail()) {
    redirect("/login");
  }

  const collection = await getMarker("userData");

  return (
    <main>
      <Content>
        <h1>admin</h1>

        <table>
          <tbody>
            {collection.map(({ id, data }) => (
              <tr key={id}>
                {Object.entries(data).map(([name, value]) => (
                  <td key={name}>
                    {name}: {String(value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Content>
    </main>
  );
}
