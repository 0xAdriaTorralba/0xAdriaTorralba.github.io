RSpec.describe "/research/" do
  let(:doc) { doc_for("/research/") }

  # {\'\i} in papers.bib gave a dotless i plus a separate accent (U+0131 U+0301),
  # which many fonts draw apart. {\'i} gives one character.
  it "writes the accent of «Criptología» as one character" do
    venue = doc.at_css("#RECSI2026 .periodical").text
    expect(venue).to include("sobre Criptolog\u00EDa y Seguridad")
  end
end
