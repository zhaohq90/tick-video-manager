/**
 * 数据解析工具
 * 解析源数据文件（db_*.js）为 JSON 对象
 */

/**
 * 解析 db_videos.js 文件
 * 格式：window.videos = { ... }
 */
function parseVideosFile(content) {
  // 移除 window.videos = 前缀，提取 JSON 部分
  const match = content.match(/window\.videos\s*=\s*(\{[\s\S]*\});?\s*$/);
  if (!match) {
    throw new Error('无法解析 db_videos.js 文件');
  }

  try {
    // 使用 Function 构造器安全解析（因为 JSON 中可能包含注释等非标准格式）
    const fn = new Function('return ' + match[1]);
    return fn();
  } catch (e) {
    throw new Error('解析 db_videos.js 失败: ' + e.message);
  }
}

/**
 * 解析 db_authors.js 文件
 * 格式：window.authors = { ... }
 */
function parseAuthorsFile(content) {
  const match = content.match(/window\.authors\s*=\s*(\{[\s\S]*\});?\s*$/);
  if (!match) {
    throw new Error('无法解析 db_authors.js 文件');
  }

  try {
    const fn = new Function('return ' + match[1]);
    return fn();
  } catch (e) {
    throw new Error('解析 db_authors.js 失败: ' + e.message);
  }
}

/**
 * 解析 db_likes.js 文件
 * 格式：Set 数据结构，包含点赞的视频 ID
 */
function parseLikesFile(content) {
  // 格式可能是 window.likes = new Set([...]) 或类似
  const match = content.match(/window\.likes\s*=\s*new\s+Set\((\[[\s\S]*?\])\)/);
  if (!match) {
    // 尝试其他可能的格式
    const match2 = content.match(/window\.likes\s*=\s*(\[[\s\S]*?\])/);
    if (match2) {
      try {
        const fn = new Function('return ' + match2[1]);
        return new Set(fn());
      } catch (e) {
        return new Set();
      }
    }
    return new Set();
  }

  try {
    const fn = new Function('return ' + match[1]);
    return new Set(fn());
  } catch (e) {
    return new Set();
  }
}

/**
 * 解析 db_bookmarked.js 文件
 * 收藏的视频 ID 集合
 */
function parseBookmarkedFile(content) {
  const match = content.match(/window\.bookmarked\s*=\s*(\{[\s\S]*?\});?\s*$/);
  if (!match) {
    // 尝试 Set 格式
    const match2 = content.match(/window\.bookmarked\s*=\s*new\s+Set\((\[[\s\S]*?\])\)/);
    if (match2) {
      try {
        const fn = new Function('return ' + match2[1]);
        const arr = fn();
        return {
          downloaded: new Set(arr)
        };
      } catch (e) {
        return { downloaded: new Set() };
      }
    }
    return { downloaded: new Set() };
  }

  try {
    const fn = new Function('return ' + match[1]);
    return fn();
  } catch (e) {
    return { downloaded: new Set() };
  }
}

/**
 * 解析 db_following.js 文件
 * 关注的作者数据
 */
function parseFollowingFile(content) {
  const match = content.match(/window\.following\s*=\s*(\{[\s\S]*\});?\s*$/);
  if (!match) {
    throw new Error('无法解析 db_following.js 文件');
  }

  try {
    const fn = new Function('return ' + match[1]);
    return fn();
  } catch (e) {
    throw new Error('解析 db_following.js 失败: ' + e.message);
  }
}

/**
 * 解析 facts.json 文件
 */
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
  parseFactsFile
};