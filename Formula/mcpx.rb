class Mcpx < Formula
  desc "Universal AI coding stack manager: MCP servers + Claude Code skills"
  homepage "https://github.com/IrfanSadiqRahat/mcpx"
  url "https://registry.npmjs.org/mcpx/-/mcpx-0.3.0.tgz"
  sha256 "REPLACE_WITH_NPM_TARBALL_SHA256"
  license "MIT"

  depends_on "node"

  def install
    system "npm", "install", *Language::Node.std_npm_install_args(libexec)
    bin.install_symlink Dir["#{libexec}/bin/*"]
  end

  test do
    assert_match "mcpx", shell_output("#{bin}/mcpx --version")
  end
end
