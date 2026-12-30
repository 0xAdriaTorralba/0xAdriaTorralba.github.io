# Sass starts main.css with a byte order mark (BOM). cssminify2 then walks the
# file with css[i], and in a string with a character that is not ASCII, Ruby
# counts from the start on every step: the time grows with the square of the
# size, and main.css took minutes (464 s of build, now 59 s). This takes the BOM off, minifies, and puts
# it back. The output does not change.
require 'cssminify2'

module CssMinifyBom
  BOM = "\uFEFF".freeze

  def compress(source = '', length = 5000)
    return super unless source.is_a?(String) && source.encoding == Encoding::UTF_8 && source.start_with?(BOM)

    BOM + super(source.delete_prefix(BOM), length)
  end
end

CSSminify2.prepend(CssMinifyBom)
