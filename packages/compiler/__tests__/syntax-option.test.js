const path = require("path");
const { createRequire } = require("module");

const { transform, transformAsync } = require("../index");

const babelPackageDir = path.resolve(__dirname, "../../babel-plugin");
const requireBabel = createRequire(path.join(babelPackageDir, "package.json"));
const babel = requireBabel("@babel/core");
const babelPlugin = requireBabel(babelPackageDir);

const jsx = "export const V = () => <div>hi</div>;";
const tsrx = `export function V(props) @{
  <>
    <style>.x { color: red; }</style>
    @if (props.on) {
      <p class="x">{"yes"}</p>
    }
  </>
}`;

describe("transform() `syntax` option", () => {
  for (const filename of ["a.tsx", "a.tsrx", undefined]) {
    it(`"auto" and undefined equal omitting it (${filename})`, () => {
      const source = filename === "a.tsrx" ? tsrx : jsx;
      const omitted = transform(source, { filename });
      expect(transform(source, { filename, syntax: "auto" })).toEqual(omitted);
      expect(transform(source, { filename, syntax: undefined })).toEqual(omitted);
    });
  }

  it('"tsrx" compiles TSRX in a file not named .tsrx', async () => {
    const options = { filename: "a.tsx", syntax: "tsrx" };
    const result = transform(tsrx, options);
    expect(result.css).toContain("color: red");
    expect(result.code).toContain("_$template");
    expect(await transformAsync(tsrx, options)).toEqual(result);

    expect(() => transform(tsrx, { filename: "a.tsx" })).toThrow();
    expect(() => transform(tsrx, { filename: "a.tsx", syntax: "auto" })).toThrow();
  });

  it('"jsx" compiles JSX in a .tsrx file', async () => {
    const options = { filename: "a.tsrx", syntax: "jsx" };
    const result = transform(jsx, options);
    expect(result.code).toBe(transform(jsx, { filename: "a.tsx" }).code);
    expect(result).not.toHaveProperty("css");
    expect(await transformAsync(jsx, options)).toEqual(result);

    const viaBabel = babel.transformSync(jsx, {
      filename: "a.tsrx",
      babelrc: false,
      configFile: false,
      plugins: [[babelPlugin, { syntax: "jsx" }]]
    });
    expect(viaBabel.code).toContain("_$template");
  });

  it('"jsx" accepts TypeScript in a .tsrx file', () => {
    const source = "export const V = (p: { n: number }) => <div>{p.n as number}</div>;";
    expect(transform(source, { filename: "a.tsrx", syntax: "jsx" }).code).toBe(
      transform(source, { filename: "a.tsx" }).code
    );
  });

  it('"jsx" reports TSRX source as a parse error, not a filename error', () => {
    let error;
    try {
      transform(tsrx, { filename: "a.tsrx", syntax: "jsx" });
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeDefined();
    expect(error.message).not.toMatch(/unknown option|Unknown file extension/);
  });

  for (const syntax of ["tsx", "", null, true]) {
    it(`rejects ${JSON.stringify(syntax)}`, async () => {
      const message = '`syntax` option must be "auto", "jsx" or "tsrx"';
      expect(() => transform(jsx, { syntax })).toThrow(TypeError);
      expect(() => transform(jsx, { syntax })).toThrow(message);
      await expect(transformAsync(jsx, { syntax })).rejects.toThrow(message);
    });
  }
});
