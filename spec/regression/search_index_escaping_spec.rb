# Regression guard.
# - Bug: the site search showed "Binary &amp;amp; Main" and "Today&#39;s".
#   _scripts/search.liquid.js escaped the title of each collection item twice.
# - Why this test exists: ninja-keys inserts a title as HTML. Escaping twice
#   shows entities to the reader, and not escaping lets a title add markup to
#   the page. The template must escape exactly once, for any title.

require "execjs"
require "jekyll"
require "tmpdir"

RSpec.describe "search index (assets/js/search-data.js)" do
  # Runs the generated file as the browser does and returns its items.
  def items_of(javascript)
    ExecJS.compile("const document = { querySelector: () => ({}) };\n#{javascript}")
          .eval("ninja.data.map(({ title, description }) => ({ title, description }))")
  end

  # What the reader sees.
  def text_of(title)
    Nokogiri::HTML.fragment(title).text
  end

  it "shows no HTML entity in any title of the site" do
    titles = items_of(File.read(site_path("assets/js/search-data.js"), encoding: "UTF-8")).map { |i| text_of(i["title"]) }

    expect(titles).to include("ZisK zkVM — Binary & Main circuits review")
    expect(titles.grep(/&(#\d+|#x\h+|[a-z]+);/i)).to eq([])
  end

  describe "with hostile titles" do
    hostile = {
      "<script>window.ran = 1</script>Script tag"  => "Script tag",
      "<img src=x onerror='window.ran = 1' "       => "<img src=x onerror='window.ran = 1'",
      "&lt;script&gt;window.ran = 1&lt;/script&gt;" => "<script>window.ran = 1</script>",
      %q(Single ' and double " quotes)             => %q(Single ' and double " quotes),
      %q('+alert(1)+' and "+alert(1)+")            => %q('+alert(1)+' and "+alert(1)+"),
      "Ends with a backslash \\"                   => "Ends with a backslash \\",
      "Written &amp; escaped"                      => "Written & escaped",
      "Written & raw"                              => "Written & raw",
    }

    let(:items) do
      Dir.mktmpdir do |dir|
        FileUtils.mkdir_p([File.join(dir, "_scripts"), File.join(dir, "_talks")])
        FileUtils.cp(repo_path("_scripts/search.liquid.js"), File.join(dir, "_scripts"))
        hostile.keys.each_with_index do |title, i|
          File.write(File.join(dir, "_talks", "#{i}.md"), "#{{ "title" => title, "description" => title }.to_yaml}---\n")
        end
        Jekyll.logger.log_level = :error
        Jekyll::Site.new(
          Jekyll.configuration(
            "source" => dir, "destination" => File.join(dir, "_site"), "disable_disk_cache" => true, "quiet" => true,
            "include" => ["_scripts"], "plugins" => ["jemoji"], "collections" => { "talks" => { "output" => true } }
          )
        ).process
        items_of(File.read(File.join(dir, "_site/assets/js/search-data.js"), encoding: "UTF-8"))
      end
    end

    it "writes valid JavaScript, adds no element, and keeps the text of the title" do
      titles = items.map { |i| i["title"] }.last(hostile.length)

      expect(titles.map { |t| text_of(t) }).to eq(hostile.values)
      expect(titles.flat_map { |t| Nokogiri::HTML.fragment(t).css("*").map(&:name) }).to eq([])
    end
  end
end
