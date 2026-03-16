const zlib = require('zlib');

function base64Decode(str) {
  return Buffer.from(str, 'base64');
}

function gzipDecompress(compressed) {
  return new Promise((resolve, reject) => {
    zlib.gunzip(compressed, (err, result) => {
      if (err) {
        reject(err);
      } else {
        resolve(result.toString('utf-8'));
      }
    });
  });
}

function tryParseJson(str) {
  if (typeof str !== 'string') return null;
  try {
    return JSON.parse(str);
  } catch (e) {
    try {
      const fn = new Function('return ' + str);
      return fn();
    } catch (e2) {
      return null;
    }
  }
}

async function parseVideosFile(content) {
  const gzipMatch = content.match(/window\.dbv_base64\s*=\s*"([^"]+)"/);
  if (gzipMatch) {
    try {
      const compressed = base64Decode(gzipMatch[1]);
      const decompressed = await gzipDecompress(compressed);
      const parsed = tryParseJson(decompressed);
      if (parsed) return parsed;
    } catch (e) {
      console.error('Gzip 解压 db_videos 失败:', e.message);
    }
  }

  const jsonMatch = content.match(/window\.videos\s*=\s*(\{[\s\S]*\});?\s*$/);
  if (jsonMatch) {
    try {
      const fn = new Function('return ' + jsonMatch[1]);
      return fn();
    } catch (e) {
      throw new Error('解析 db_videos.js 失败: ' + e.message);
    }
  }

  throw new Error('无法解析 db_videos.js 文件');
}

async function parseAuthorsFile(content) {
  const gzipMatch = content.match(/window\.dba_base64\s*=\s*"([^"]+)"/);
  if (gzipMatch) {
    try {
      const compressed = base64Decode(gzipMatch[1]);
      const decompressed = await gzipDecompress(compressed);
      const parsed = tryParseJson(decompressed);
      if (parsed) return parsed;
    } catch (e) {
      console.error('Gzip 解压 db_authors 失败:', e.message);
    }
  }

  const jsonMatch = content.match(/window\.authors\s*=\s*(\{[\s\S]*\});?\s*$/);
  if (jsonMatch) {
    try {
      const fn = new Function('return ' + jsonMatch[1]);
      return fn();
    } catch (e) {
      throw new Error('解析 db_authors.js 失败: ' + e.message);
    }
  }

  throw new Error('无法解析 db_authors.js 文件');
}

async function parseLikesFile(content) {
  const gzipMatch = content.match(/window\.db_base64\s*=\s*"([^"]+)"/);
  if (gzipMatch) {
    try {
      const compressed = base64Decode(gzipMatch[1]);
      const decompressed = await gzipDecompress(compressed);
      const parsed = tryParseJson(decompressed);
      if (parsed && parsed.likes && Array.isArray(parsed.likes)) {
        return new Set(parsed.likes);
      } else if (parsed && parsed.likes && Array.isArray(parsed.likes.masterList)) {
        return new Set(parsed.likes.masterList);
      } else if (Array.isArray(parsed)) {
        return new Set(parsed);
      }
    } catch (e) {
      console.error('Gzip 解压 db_likes 失败:', e.message);
    }
  }

  const setMatch = content.match(/window\.likes\s*=\s*new\s+Set\((\[[\s\S]*?\])\)/);
  if (setMatch) {
    try {
      const fn = new Function('return ' + setMatch[1]);
      return new Set(fn());
    } catch (e) {}
  }

  return new Set();
}

async function parseBookmarkedFile(content) {
  const gzipMatch = content.match(/window\.dbb_base64\s*=\s*"([^"]+)"/);
  if (gzipMatch) {
    try {
      const compressed = base64Decode(gzipMatch[1]);
      const decompressed = await gzipDecompress(compressed);
      const parsed = tryParseJson(decompressed);
      if (parsed) {
        const result = { ...parsed };
        if (parsed.downloaded && Array.isArray(parsed.downloaded)) {
          result.downloaded = new Set(parsed.downloaded);
        }
        if (parsed.masterList && Array.isArray(parsed.masterList)) {
          result.masterList = new Set(parsed.masterList);
        }
        return result;
      }
    } catch (e) {
      console.error('Gzip 解压 db_bookmarked 失败:', e.message);
    }
  }

  const jsonMatch = content.match(/window\.bookmarked\s*=\s*(\{[\s\S]*?\});?\s*$/);
  if (jsonMatch) {
    try {
      const fn = new Function('return ' + jsonMatch[1]);
      return fn();
    } catch (e) {}
  }

  return { downloaded: new Set(), masterList: new Set() };
}

async function parseFollowingFile(content) {
  const gzipMatch = content.match(/window\.dbf_base64\s*=\s*"([^"]+)"/);
  if (gzipMatch) {
    try {
      const compressed = base64Decode(gzipMatch[1]);
      const decompressed = await gzipDecompress(compressed);
      const parsed = tryParseJson(decompressed);
      if (parsed) return parsed;
    } catch (e) {
      console.error('Gzip 解压 db_following 失败:', e.message);
    }
  }

  const jsonMatch = content.match(/window\.following\s*=\s*(\{[\s\S]*\});?\s*$/);
  if (jsonMatch) {
    try {
      const fn = new Function('return ' + jsonMatch[1]);
      return fn();
    } catch (e) {
      throw new Error('解析 db_following.js 失败: ' + e.message);
    }
  }

  throw new Error('无法解析 db_following.js 文件');
}

async function parseTextsFile(content) {
  const gzipMatch = content.match(/window\.dbvd_base64\s*=\s*"([^"]+)"/);
  if (gzipMatch) {
    try {
      const compressed = base64Decode(gzipMatch[1]);
      const decompressed = await gzipDecompress(compressed);
      const parsed = tryParseJson(decompressed);
      if (parsed) return parsed;
    } catch (e) {
      console.error('Gzip 解压 db_texts 失败:', e.message);
    }
  }

  return {};
}

function parseFactsFile(content) {
  try {
    return JSON.parse(content);
  } catch (e) {
    return {};
  }
}

module.exports = {
  parseVideosFile,
  parseAuthorsFile,
  parseLikesFile,
  parseBookmarkedFile,
  parseFollowingFile,
  parseTextsFile,
  parseFactsFile
};