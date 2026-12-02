import { describe, expect, it } from "vitest";
import { personalSearchRedirect } from "@/lib/search-guard";

const params = (q: string) => new URLSearchParams({ q });
const STOPPED = "?stoppet=personopplysninger";

describe("personalSearchRedirect", () => {
  it("stops a national identity number on every search path", () => {
    expect(personalSearchRedirect("/sok", params("12345678901"))).toEqual({
      pathname: "/sok",
      search: STOPPED,
    });
    expect(personalSearchRedirect("/nb/sok", params("12345678901"))?.pathname).toBe("/sok");
    expect(personalSearchRedirect("/pl/sok/", params("12345678901"))?.pathname).toBe("/pl/sok");
  });

  it("lets ordinary searches and postcodes through", () => {
    expect(personalSearchRedirect("/sok", params("faktura"))).toBeNull();
    expect(personalSearchRedirect("/sok", params("5003"))).toBeNull();
    expect(personalSearchRedirect("/sok", new URLSearchParams())).toBeNull();
  });

  it("only looks at the search page", () => {
    expect(personalSearchRedirect("/faktura", params("12345678901"))).toBeNull();
    expect(personalSearchRedirect("/en/soknad", params("12345678901"))).toBeNull();
  });
});
