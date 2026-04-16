// Mock stub for phaser3spectorjs debug tool — not needed in production
module.exports = {
  SpectorJS: function() {
    return { displayUI: () => {}, capture: () => {} }
  }
}
