# Some entries of papers.bib have a full address in `doi` (doi.org, a handle or
# Dialnet). The template put https://doi.org/ before it, and for Dialnet the
# result was an error 400.
RSpec.describe "DOI buttons" do
  %w[/ /research/].each do |page|
    it "have one address, not two joined, on #{page}" do
      hrefs = doc_for(page).css(".links a").select { |a| a.text.strip == "DOI" }.map { |a| a["href"] }
      expect(hrefs).not_to be_empty
      expect(hrefs).to all(match(%r{\Ahttps://(?!.*://)}))
    end
  end
end
