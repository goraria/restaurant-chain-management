import {it,expect,vi} from "vitest";
import {localDateTimeValue,listPath} from "@/utils/form-values";
it("edits ISO timestamps using the local calendar time rather than shifting a Vietnam shift by seven hours",()=>{const spy=vi.spyOn(Date.prototype,"getTimezoneOffset").mockReturnValue(-420);expect(localDateTimeValue("2030-01-01T01:00:00Z")).toBe("2030-01-01T08:00");spy.mockRestore();});
it.each([["/manager/menu/create","/manager/menu"],["/manager/menu/update/abc","/manager/menu"],["/manager/recipe/abc","/manager/recipe"]])("returns from the form %s to %s",(path,parent)=>expect(listPath(path)).toBe(parent));

