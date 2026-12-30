# Regression guard.
# - Bug: 58 pages loaded MathJax (about 200 kB, and more than 300 ms of blocked
#   main thread on a simulated phone) and no page had a formula.
# - Why this test exists: `enable_math` in _config.yml is one switch for the
#   whole site. This fails in both directions: MathJax without a formula, and
#   a formula that would stay as raw LaTeX because MathJax is off.

RSpec.describe "MathJax" do
  # The delimiters of assets/js/mathjax-setup.js, plus the MathJax defaults.
  FORMULA = /\$\$.+?\$\$|\\\(.+?\\\)|\\\[.+?\\\]|\\begin\{\w+\*?\}|\$(?=\S)[^$\n]*[\\^_{}=][^$\n]*(?<=\S)\$/m

  it "is loaded if, and only if, a page of the site has a formula" do
    loads = []
    formulas = []
    Dir.glob(site_path("**/*.html")).each do |file|
      next if file.start_with?(site_path("assets/"))
      doc = Nokogiri::HTML(File.read(file, encoding: "UTF-8"))
      loads << file if doc.at_css("script[src*='mathjax']")
      doc.css("script, style, pre, code").remove # MathJax skips these too
      formulas << file if doc.at_css("math, script[type^='math/']") || doc.text.match?(FORMULA)
    end

    expect(!loads.empty?).to eq(!formulas.empty?),
      "#{loads.length} pages load MathJax and #{formulas.length} have a formula " \
      "(#{formulas.first(3).join(", ")}). Set `enable_math` in _config.yml to match."
  end
end
