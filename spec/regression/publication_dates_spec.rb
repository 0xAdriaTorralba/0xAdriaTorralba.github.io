# Regression guard.
# - Bug: every publication on /research/ showed "Dec". Only one entry had a
#   month, and _layouts/bib.liquid did not empty `entrymonth` between entries,
#   so the month of one entry passed to all the entries after it.
# - Why this test exists: the leak gives a wrong date with no build warning.
#   The expected dates come from _bibliography/papers.bib, entry by entry.

RSpec.describe "publication dates on /research/" do
  MONTHS = %w[jan feb mar apr may jun jul aug sep oct nov dec].freeze
  DATE = /(?:\b(#{MONTHS.map(&:capitalize).join("|")})[a-z]*\s+)?(\d{4})\z/

  # key => [month or nil, year], read from the source.
  let(:expected) do
    File.read(repo_path("_bibliography/papers.bib"), encoding: "UTF-8")
        .split(/^@(?=\w+\{[^=]*,\s*$)/).drop(1).to_h do |entry|
      field = ->(name) { entry[/^\s*#{name}\s*=\s*\{?"?(\w+)/, 1] }
      [entry[/\{\s*([^,\s]+)/, 1], [field.call("month")&.capitalize, field.call("year")]]
    end
  end

  let(:rendered) do
    doc_for("/research/").css(".publications ol.bibliography > li").to_h do |li|
      date = li.at_css(".periodical").text.strip.gsub(/\s+/, " ")
      [li.at_css("div[id]")["id"], date.match(DATE)&.captures]
    end
  end

  it "shows the month of the entry itself, and no month when the entry has none" do
    expect(expected.length).to be >= 9
    expect(rendered).to eq(expected)
  end
end
