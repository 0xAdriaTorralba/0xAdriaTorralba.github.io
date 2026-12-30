# Regression guard.
# - Bug: the build took minutes in cssminify2, because of the byte order mark
#   that Sass writes at the start of main.css. See _plugins/css-minify-bom.rb.
# - Why this test exists: the plugin changes how a gem is called. The output
#   must stay the same, byte by byte, and the time must not grow back.

require "timeout"
require repo_path("_plugins/css-minify-bom.rb")

RSpec.describe "CSS minifier with a byte order mark" do
  let(:css) { "\uFEFF" + (1..200).map { |i| ".a#{i} { color: #ffffff; margin: 0px; content: \"\u25CF\" }\n" }.join }

  it "gives the same bytes as the gem alone" do
    gem_alone = CSSminify2.instance_method(:compress).super_method.bind_call(CSSminify2.new, css.dup)
    expect(CSSminify2.new.compress(css.dup)).to eq(gem_alone)
  end

  it "minifies 350 kB in seconds" do
    # Without the plugin the time grows with the square of the size: about 20 s here.
    big = "\uFEFF" + (1..9000).map { |i| ".a#{i} { color: #ffffff; margin: 0px }\n" }.join
    Timeout.timeout(10) { CSSminify2.new.compress(big) }
  end
end
