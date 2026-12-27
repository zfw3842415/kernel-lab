import type {Lesson} from '../model'

const lessons:Lesson[] = [
  {
    id: "11.1",
    title: "扩展属性怎样跟着文件移动",
    lead: "给一份照片加上分类标签后，重命名仍能读到标签，只复制正文却丢失了它。这个值最初存在哪里？",
    parts: [
      ["一份文件可以有多份附加信息","扩展属性给文件对象增加按名称访问的值，正文的字节偏移和长度无须变化。应用可用 `user.` 前缀保存小型自定义元数据。其他前缀如 system、security 和 trusted 有各自的用途与访问规则。属性值可以是二进制，内部允许出现零字节，长度为零的已有属性也要和根本没有这个名字区分。"],
      ["操作对象由接口决定","常规路径形式通常跟随符号链接，l 开头的变体针对链接本身，f 开头的变体则沿已经打开的文件描述符访问。给一个硬链接设置属性后，通过同一 inode 的另一个名字也能看到它。只复制文件数据会产生一个新对象，除非复制工具额外保留属性，否则不应期待标签自动转移。"],
      ["读取大小之后可能发生变化","底层接口允许先查询值的长度，再分配缓冲区读取。两次调用之间若有其他进程扩展了属性，第二次可能报告 ERANGE，需要重新确认大小并限制重试。`XATTR_CREATE` 只允许新建，`XATTR_REPLACE` 只允许更新已有项。它们约束的是单个名称的存在条件，不能提供多个属性共同提交的事务。"]
    ],
    details: [
      "VFS 提供 getxattr、setxattr、listxattr、removexattr 等操作，检查访问条件后再由具体文件系统及相应属性处理器解释名字和值。",
      "原书的 Ext3 可将多个属性放入属性块，并借日志协调元数据修改。相同内容的属性块可以共享，变更时要避免破坏其他引用者的内容。",
      "Ext2 的属性块也要管理名字、值、空间和引用。它没有 Ext3 的日志事务，二者共享的上层接口不意味着崩溃恢复方式相同。"
    ],
    example: {
      label: "在临时文件上比较硬链接与正文副本",
      lang: "Python",
      code: "import os, tempfile\nfrom pathlib import Path\nwith tempfile.TemporaryDirectory() as d:\n    a, b, c = [Path(d, n) for n in (\"a\", \"b\", \"c\")]\n    a.write_bytes(b\"img\")\n    os.link(a, b)\n    os.setxattr(a, \"user.label\", b\"blue\")\n    c.write_bytes(a.read_bytes())\n    print(os.getxattr(b, \"user.label\"))\n    print(\"user.label\" in os.listxattr(c))",
      result: "在支持硬链接和 user 属性的 Linux 临时目录中，b 读到 blue，c 的检查通常为 False。若报告不支持或权限不足，先核对挂载类型和当前账号的访问条件。"
    },
    now: "Linux 7.4 的 Ext3 格式由 ext4 驱动处理。现代 ext4 可能使用 inode 内剩余空间、外部属性块，启用相应特性时还可用单独 inode 保存较大的值。不要把书中某种磁盘布局的容量当成通用限制。",
    steps: [
      ["照片 a","inode 81，正文 3 B","另建硬链接 b，两条路径共享数据与元信息。"],
      ["设置属性","user.label = blue","新增 4 字节属性值，正文长度仍为 3。"],
      ["读取 b","值为 blue","沿 b 找到同一文件对象。"],
      ["复制正文","c → inode 94","只交付 3 字节内容，未请求复制属性。"],
      ["核对结果","a、b 有标签，c 无","本例三个名字下正文相同，但附加信息不同。"]
    ],
    questions: [
      ["user.note 已存在，值长为零。用 XATTR_CREATE 再设同名值，通常怎样？",["因属性名已经存在而无法重新创建","空值等同于不存在，因此创建成功","创建标志允许覆盖已有值"],0,"零长度也是有效值，创建条件检查的是属性名是否已经存在。"],
      ["先查得大小 8，再读取却报告 ERANGE，可能是什么原因？",["名字和终止符也占用这 8 字节","取值接口要求长度向块大小对齐","两次调用之间另有进程扩大了属性值"],2,"长度查询与实际读取分开进行，应用需要处理并发变化。"]
    ],
    refs: [
      ["Linux 手册 · 扩展属性的命名空间","https://man7.org/linux/man-pages/man7/xattr.7.html"],
      ["Linux 手册 · 获取值和缓冲区大小","https://man7.org/linux/man-pages/man2/getxattr.2.html"],
      ["Linux 手册 · 创建和替换","https://man7.org/linux/man-pages/man2/setxattr.2.html"],
      ["内核文档 · Ext4 属性布局","https://docs.kernel.org/filesystems/ext4/attributes.html"]
    ],
    source: ["fs/xattr.c","vfs_getxattr"]
  },
  {
    id: "11.2",
    title: "ACL 里的写权限为什么没生效",
    lead: "权限清单写着 user:lin:rw-，Lin 仍然不能保存修改。应该检查哪一项，又在什么情况下会查看其他用户权限？",
    parts: [
      ["按身份选择规则","以普通进程对本地文件的自主访问检查为例。先判断它是否是文件属主，若是就看属主项。否则检查是否有对应的命名用户项。若已经命中该用户项，即使最后有效权限不足，也不会转去尝试一个更宽松的所属组或 other 项。这样的优先级使同一账户的单独规则可以收窄它原本通过组获得的权限。"],
      ["掩码给哪几类权限设置上限","命名用户、文件所属组以及命名组的有效权限受 ACL mask 限制。命名用户写着 rw-，mask 只有 r--，交集便只剩 r--。属主项和 other 不经过这个掩码。若没有命名用户匹配，检查各匹配组，需有一个匹配项与掩码都覆盖所请求的权限。没有任何组匹配时才考察 other。"],
      ["模式位和继承从哪里来","存在 mask 时，传统模式位中间的三位对应掩码，未必等于文件所属组自己的规则。通过 chmod 修改这些位会影响命名用户的有效权限。目录还能有默认 ACL，供新子对象继承并受创建请求的 mode 限制。没有默认 ACL 时才走常见的 mode 与 umask 计算。真实打开还要检查父目录、挂载属性和安全策略。"]
    ],
    details: [
      "通用检查将请求权限与访问 ACL 中选定条目比较。目录上的访问 ACL 管当前访问，默认 ACL 则参与新建子对象的权限构造。",
      "旧 Ext3 通过系统扩展属性保存访问和默认 ACL，文件系统负责在磁盘格式与内存结构之间转换，修改时还要与 inode 模式位及日志协调。",
      "Ext2 也可用系统扩展属性保存 ACL 并复用通用判断。是否可用还取决于内核和文件系统支持，权限清单的解释要与实际挂载条件一致。"
    ],
    example: {
      label: "纸面清单，Lin 同时属于 edit 组",
      lang: "ACL",
      code: "user::rw-\nuser:lin:rw-\ngroup::r--\ngroup:edit:rw-\nmask::r--\nother::---",
      result: "假设 Lin 不是属主，她命中 user:lin，再受 mask 限制，只能读。edit 的写位不能额外授予。若仅把 mask 放宽为 rw-，Lin 与 edit 的有效权限都会改变，应分别评估。"
    },
    now: "7.4 仍可从 posix_acl_permission 跟踪主体匹配和掩码判断。当前内核还支持带身份映射的挂载，分析属主与组时需要考虑挂载映射。书中的 Ext3 专用路径在当前版本对应 ext4 的 ACL 实现。",
    steps: [
      ["请求","Lin 请求写入","假设目录搜索、只读挂载等额外条件均已排除。"],
      ["属主检查","属主为 Mei","Lin 不是属主，继续找命名用户项。"],
      ["命名用户","lin 匹配 rw-","命中后不再转向 edit 组。"],
      ["掩码","rw- 与 r-- → r--","写位被掩码过滤，保留读位。"],
      ["判定","写入被拒，读取可过","即使 edit 项列有写权限，也不会重新选择另一个身份分支。"]
    ],
    questions: [
      ["存在扩展 ACL 与 mask 时，ls -l 的组权限三位通常对应什么？",["所有组条目之和","ACL mask","文件所属组的未裁剪权限"],1,"模式位要与 ACL 结构同步，有 mask 时中间三位表示组类的上限。"],
      ["普通用户命中一条只读的命名用户项，同属的一个组允许写，能否改走组规则取得写权限？",["不能，命名用户分支已决定结果","可以，所有匹配项都按位合并","只要 other 允许写入就能回退使用"],0,"命名用户命中后按该规则及掩码判断，不再回退到其他分支。"]
    ],
    refs: [
      ["Linux 手册 · ACL 检查与继承","https://man7.org/linux/man-pages/man5/acl.5.html"],
      ["Linux 手册 · 查看有效 ACL","https://man7.org/linux/man-pages/man1/getfacl.1.html"],
      ["内核文档 · 挂载身份映射","https://docs.kernel.org/filesystems/idmappings.html"]
    ],
    source: ["fs/posix_acl.c","posix_acl_permission"]
  }
]

export default lessons
